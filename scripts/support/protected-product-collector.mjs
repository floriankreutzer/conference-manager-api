import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { loadMigrations } from '../db-migrations.mjs';
import { isInternalUuid } from '../../src/domain/identifiers.js';
import { withPostgresTransaction } from '../../src/persistence/postgres/transaction.js';
import { createPostgresProtectedRuntimeExecutionScopes }
  from '../../src/persistence/postgres/protected-runtime-execution-scopes.js';
import { AUDIT_COLUMNS, createTenantAuditRowVerifier, mapAuditRow } from '../../src/persistence/postgres/audit-repository.js';
import { createSegmentRowVerifier, mapEventRow, PLATFORM_AUDIT_EVENT_COLUMNS }
  from '../../src/persistence/postgres/platform-audit-integrity.js';
import { platformProductFacts } from '../../src/persistence/postgres/platform-product-runtime-facts.js';
import { compileRuntimeProductReport } from '../../src/observability/product-runtime-report.js';
import { AUDIT_ACTION } from '../../src/audit/event.js';
import { createPostgresPlatformAuditRepository } from '../../src/persistence/postgres/platform-audit-repository.js';
import { createPostgresPlatformOperatorRepository } from '../../src/persistence/postgres/platform-operator-repository.js';
import { createPostgresPlatformMeteringRepository, createPostgresPlatformUsageSource }
  from '../../src/persistence/postgres/platform-metering-repository.js';
import { createPlatformAuditService } from '../../src/platform/audit/audit-service.js';
import { createPlatformAuthorizationPolicy } from '../../src/platform/identity/policy.js';
import { createPlatformTenantTargetPolicy } from '../../src/platform/identity/tenant-target-policy.js';
import { createPlatformMeteringService, createPlatformUsageEventSourceAuthority, usageEventFingerprint }
  from '../../src/platform/application/metering-service.js';
import { DAY_MS } from '../../src/observability/product-delivery-contract.js';

const MAX_EVENTS = 2000;
const refuse = () => { throw new Error('PROTECTED_PRODUCT_COLLECTION_REFUSED'); };
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

async function tenantSource(query, tenantIds, secret) {
  const result = await query(`SELECT ${AUDIT_COLUMNS} FROM audit_events
    WHERE tenant_id=ANY($1::uuid[]) ORDER BY tenant_id,id LIMIT $2`, [tenantIds, MAX_EVENTS + 1]);
  if (result.rows.length > MAX_EVENTS) refuse();
  const chains = new Map();
  for (const row of result.rows) {
    if (!tenantIds.includes(row.tenant_id)) refuse();
    if (!chains.has(row.tenant_id)) chains.set(row.tenant_id, []);
    chains.get(row.tenant_id).push(row);
  }
  const verify = createTenantAuditRowVerifier({ hmacSecret: secret });
  for (const rows of chains.values()) if (!verify(rows)) refuse();
  return { state: 'available', events: result.rows.map(mapAuditRow), rawCount: result.rows.length };
}

async function platformSource(query, tenantIds, epoch, secret, maximum) {
  const result = await query(`SELECT s.*,h.event_count,h.terminal_event_hash,h.terminal_checkpoint_hash
    FROM platform_audit_segments s JOIN platform_audit_segment_heads h ON h.segment_id=s.id
    WHERE s.environment='int' AND s.deployment_epoch=$1 LIMIT 2`, [epoch]);
  if (result.rows.length !== 1) refuse();
  const row = result.rows[0], count = Number(row.event_count);
  if (!Number.isSafeInteger(count) || count < 1 || count > maximum) refuse();
  const segment = { id: row.id, environment: 'int', deploymentEpoch: epoch,
    legacyEventCount: Number(row.legacy_event_count), inventoryDigest: row.inventory_digest,
    approvalReference: row.approval_reference };
  const verify = createSegmentRowVerifier({ hmacSecret: secret, segment });
  const events = await query(`SELECT ${PLATFORM_AUDIT_EVENT_COLUMNS},segment_id,segment_sequence
    FROM platform_audit_events WHERE segment_id=$1 ORDER BY segment_sequence LIMIT $2`, [row.id, maximum + 1]);
  if (events.rows.length !== count || !verify(events.rows)
    || events.rows.at(-1)?.event_hash !== row.terminal_event_hash) refuse();
  const genesis = events.rows[0];
  if (genesis.target_type !== 'platform_audit_segment' || genesis.target_id !== segment.id
    || genesis.metadata?.operation !== 'audit_segment_genesis'
    || genesis.metadata?.inventoryDigest !== segment.inventoryDigest
    || genesis.metadata?.legacyVerification !== 'unavailable') refuse();
  const checkpoints = await query(`SELECT * FROM platform_audit_segment_checkpoints
    WHERE segment_id=$1 ORDER BY event_count LIMIT $2`, [row.id, Math.floor(MAX_EVENTS / 32) + 1]);
  if (checkpoints.rows.length !== Math.floor(count / 32)) refuse();
  let previous = null;
  for (const [index, checkpoint] of checkpoints.rows.entries()) {
    const at = (index + 1) * 32;
    if (Number(checkpoint.event_count) !== at || checkpoint.previous_checkpoint_hash !== previous
      || checkpoint.terminal_event_hash !== events.rows[at - 1]?.event_hash || !verify([], checkpoint)) refuse();
    previous = checkpoint.checkpoint_hash;
  }
  if (previous !== row.terminal_checkpoint_hash) refuse();
  return { state: 'available', segmentId: row.id, startedAt: row.created_at,
    events: platformProductFacts(events.rows.map(mapEventRow)).filter(event => tenantIds.includes(event.tenantId)) };
}

// Offline owner only, bound to the existing INT database and immutable security
// epoch. No runtime grant, public ingestion route, tenant selector or Demo import.
export function collectProtectedProductReport(input) {
  return withVerifiedSources(input, 'product');
}

// Separate owner operation. Product collection cannot select this path via input.
export async function replaySyntheticUsage(input) {
  if (input?.dataProfile !== 'synthetic') refuse();
  return withVerifiedSources({ ...input, dataProfile: 'synthetic' }, 'replay');
}

// Separate entry point. No input field can switch a comparison into replay.
export async function inspectSyntheticUsage(input) {
  if (input?.dataProfile !== 'synthetic') refuse();
  return withVerifiedSources({ ...input, dataProfile: 'synthetic' }, 'inspect');
}

async function withVerifiedSources({ pool, leasePool, expectedOfflineRole, securityEpoch, dataProfile,
  tenantAuditHmacSecret, platformAuditHmacSecret } = {}, operation) {
  const replay = operation === 'replay';
  if (!pool?.connect || !pool?.query || !leasePool?.connect || !leasePool?.query || pool===leasePool
    || !isInternalUuid(securityEpoch) || !['real','synthetic'].includes(dataProfile)
    || typeof expectedOfflineRole !== 'string' || !/^[a-z][a-z0-9_]{2,62}$/.test(expectedOfflineRole)
    || expectedOfflineRole.startsWith('cm_protected_')
    || [tenantAuditHmacSecret, platformAuditHmacSecret].some(value => typeof value !== 'string'
      || Buffer.byteLength(value) < 32 || Buffer.byteLength(value) > 512)
    || tenantAuditHmacSecret === platformAuditHmacSecret) refuse();
  const migrations = await loadMigrations();
  try {
    const deadline = performance.now() + 8000;
    const scopes=createPostgresProtectedRuntimeExecutionScopes({ pool,leasePool,environment: 'int',securityEpoch });
    // The existing separate lease is acquired before BEGIN RR. A lock SELECT
    // inside RR could itself retain a pre-reset snapshot after the reset commits.
    return await scopes.withShared(()=>withPostgresTransaction(pool, async client => {
      const query = async (text, values) => {
        const remaining = Math.floor(deadline - performance.now()); if (remaining < 1) refuse();
        await client.query("SELECT set_config('statement_timeout',$1,true)", [String(remaining)]);
        const result = await client.query({ text, values });
        if (performance.now() >= deadline) refuse();return result;
      };
      const owner = await query(`SELECT current_user AS active_role,session_user AS authenticated_role,
        pg_get_userbyid(relowner) AS owner_role FROM pg_class WHERE oid='public.platform_operators'::regclass`);
      if (owner.rows.length !== 1 || ['active_role','authenticated_role','owner_role']
        .some(key => owner.rows[0][key] !== expectedOfflineRole)) refuse();
      const ledger = await query('SELECT version,name,checksum FROM schema_migrations ORDER BY version LIMIT $1',
        [migrations.length + 1]);
      if (ledger.rows.length !== migrations.length || ledger.rows.some((row, index) => row.version !== migrations[index].version
        || row.name !== migrations[index].name || row.checksum !== migrations[index].checksum)) refuse();
      const binding = await query(`SELECT d.created_at,e.created_at AS epoch_started_at,
        date_trunc('milliseconds',statement_timestamp()) AS observed_at FROM protected_runtime_deployments d
        JOIN protected_runtime_epoch_history e ON e.environment=d.environment AND e.security_epoch=d.security_epoch
        WHERE d.environment='int' AND d.security_epoch=$1`, [securityEpoch]);
      if (binding.rows.length !== 1) refuse();
      const now = binding.rows[0].observed_at;
      if (!(now instanceof Date)) refuse();
      const tenants = await query(`SELECT r.tenant_id,r.created_at,r.generation_id FROM tenant_runtime_registry r
        LEFT JOIN synthetic_tenant_generations g ON g.id=r.generation_id AND g.environment=r.environment
        LEFT JOIN platform_operators o ON o.id=g.operator_id
        WHERE r.environment='int' AND r.mode=$1 AND (r.mode='real' OR
          (g.state='active' AND g.security_epoch=$2 AND o.status='active' AND o.security_version=g.operator_security_version))
        ORDER BY r.tenant_id LIMIT 101`, [dataProfile, securityEpoch]);
      if (tenants.rows.length > 100 || tenants.rows.some(row => !isInternalUuid(row.tenant_id))) refuse();
      const ids = tenants.rows.map(row => row.tenant_id);
      const tenant = await tenantSource(query, ids, tenantAuditHmacSecret);
      const platform = await platformSource(query, ids, securityEpoch, platformAuditHmacSecret, MAX_EVENTS - tenant.rawCount);
      if (replay || operation === 'inspect') {
        const owners = await query(`SELECT pg_get_userbyid(relowner) AS role FROM pg_class
          WHERE oid IN ('public.platform_metering_events'::regclass,'public.platform_metering_periods'::regclass)`);
        if (owners.rows.length !== 2 || owners.rows.some(row => row.role !== expectedOfflineRole)) refuse();
        const scope = await query(`SELECT r.tenant_id,g.activated_at FROM tenant_runtime_registry r
          JOIN synthetic_tenant_generations g ON g.id=r.generation_id AND g.environment=r.environment
          JOIN platform_operators o ON o.id=g.operator_id
          WHERE r.environment='int' AND r.mode='synthetic' AND r.tenant_id=ANY($1::uuid[])
            AND g.state='active' AND g.security_epoch=$2 AND o.status='active'
            AND o.security_version=g.operator_security_version
          ORDER BY r.tenant_id ${replay ? 'FOR SHARE OF r,g,o' : ''}`, [ids,securityEpoch]);
        if (!ids.length || scope.rows.length !== ids.length) refuse();
        const starts = new Map(scope.rows.map((row,index) => {
          if (row.tenant_id !== ids[index]) refuse();
          return [row.tenant_id, Math.max(binding.rows[0].epoch_started_at.getTime(),
            platform.startedAt.getTime(), tenants.rows[index].created_at.getTime(), row.activated_at.getTime())];
        }));
        for (const start of starts.values()) if (!Number.isSafeInteger(start) || start > now.getTime()) refuse();
        const candidates = eligibleUsage(tenant.events, starts, now);
        if (!replay) return compareUsage(query, candidates, now);
        return replayVerifiedUsage({ pool, candidates, now, deadline,
          securityEpoch, segmentId: platform.segmentId, platformAuditHmacSecret });
      }
      const revisions = await query(`SELECT tenant_id,request_id,request_version,operation,captured_at,
        actor_role_at_action,record->>'status' AS request_status FROM request_revisions
        WHERE tenant_id=ANY($1::uuid[]) AND operation='transitioned' AND captured_at >= $2 AND captured_at < $3
        ORDER BY tenant_id,request_id,request_version LIMIT $4`,
      [ids, new Date(now.getTime() - 28 * DAY_MS), now, MAX_EVENTS + 1]);
      if (revisions.rows.length > MAX_EVENTS) refuse();
      const rows = revisions.rows.map(row => ({ tenantId: row.tenant_id, requestId: row.request_id,
        version: Number(row.request_version), operation: row.operation, capturedAt: row.captured_at.toISOString(),
        roleAtAction: row.actor_role_at_action, requestStatus: row.request_status }));
      const start = Math.max(binding.rows[0].epoch_started_at.getTime(), platform.startedAt.getTime(),
        ...tenants.rows.map(row => row.created_at.getTime()));
      if (!Number.isSafeInteger(start) || start > now.getTime()) refuse();
      return compileRuntimeProductReport({ observedAt: now.toISOString(), epochStartedAt: new Date(start).toISOString(),
        sourceEpoch: digest([securityEpoch, dataProfile, tenants.rows.map(row => [row.tenant_id,row.generation_id])]),
        environment: 'production', accessMode: 'application_passkey',
        sourceContext: { runtimeEnvironment: 'int', dataProfile, securityEpochDigest: digest(securityEpoch) },
        tenant, platform, revisions: { state: 'available', rows } });
    }, { isolationLevel: 'REPEATABLE READ', readOnly: !replay }));
  } catch { refuse(); }
}

function recorderFor(pool, auditRepository, now) {
  const authority = createPlatformUsageEventSourceAuthority();
  const authorizationPolicy = createPlatformAuthorizationPolicy();
  const tenantTargetPolicy = createPlatformTenantTargetPolicy({
    operatorRepository: createPostgresPlatformOperatorRepository(pool, { auditRepository }),
  });
  return authority.bindRecorder(createPlatformMeteringService({
    repository: createPostgresPlatformMeteringRepository(pool, { auditRepository }),
    usageSource: createPostgresPlatformUsageSource(pool, { counterProducersReady: false }),
    auditService: createPlatformAuditService({ repository: auditRepository, authorizationPolicy, tenantTargetPolicy }),
    authorizationPolicy, tenantTargetPolicy, usageEventSourcePolicy: authority.policy, clock: () => now.getTime(),
  }));
}

// UUIDv8 from the immutable, signed chain entry. Neither retrieval time nor
// a user-controlled correlation identifier is a source identity.
function eventId(event) {
  const bytes = createHash('sha256').update(JSON.stringify([
    'int-synthetic-usage-v1', event.tenantId, event.eventHash,
  ])).digest();
  bytes[6] = 0x80 | (bytes[6] & 15);
  bytes[8] = 0x80 | (bytes[8] & 63);
  const hex = bytes.subarray(0, 16).toString('hex');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function producer(event, recorder) {
  if (event.outcome !== 'success') return null;
  if (event.action === AUDIT_ACTION.REQUEST_CREATED && event.targetType === 'request'
    && event.previousState === null && event.newState?.status === 'Submitted'
    && event.newState.requestVersion === 1 && event.metadata?.operation === 'request_create') {
    return recorder.recordRequestCreated;
  }
  if (event.action === AUDIT_ACTION.REQUEST_TRANSITION && event.targetType === 'request'
    && ['Submitted', 'In Review'].includes(event.previousState?.status)
    && event.newState?.status === 'Confirmed' && event.metadata?.transition === 'confirm') {
    return recorder.recordBookingConfirmed;
  }
  if (event.action === AUDIT_ACTION.INTEGRATION_VERIFIED && event.targetType === 'integration'
    && event.newState?.provider === 'microsoft365' && event.newState.status === 'connected'
    && event.metadata?.operation === 'verify') return recorder.recordIntegrationOperationCompleted;
  return null;
}

function eligibleUsage(events, starts, now) {
  const month = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const candidates = [];
  for (const event of events) {
    const start = starts.get(event.tenantId);
    const occurred = Date.parse(event.occurredAt);
    if (!Number.isSafeInteger(start) || !Number.isFinite(occurred)) refuse();
    if (occurred < Math.max(start, month) || occurred >= now.getTime()) continue;
    candidates.push(event);
  }
  return candidates;
}

function sourceInput(event) {
  return { tenantId: event.tenantId, occurredAt: event.occurredAt, sourceEventId: eventId(event) };
}

async function compareUsage(query, candidates, now) {
  // Reuse the fixed event bindings without constructing a writer or calling a mutation.
  const projection = createPlatformUsageEventSourceAuthority().bindRecorder({
    recordUsageEvent: input => ({ ...usageEventFingerprint(input), tenantId: input.tenantId,
      eventType: input.eventType, occurredAt: input.occurredAt }),
  });
  const expected = [];
  for (const event of candidates) {
    const project = producer(event, projection);
    if (project) expected.push(project(sourceInput(event)));
  }
  // Match keys across all months, just like replay. A moved occurrence is a
  // conflict, never an apparent gap. No Tenant or event identity leaves SQL.
  const result = await query(`
    SELECT count(*) FILTER (WHERE e.source_event_key IS NULL)::int AS missing,
      count(*) FILTER (WHERE e.payload_digest = s.digest AND e.event_type = s.kind
        AND e.dimension = s.dimension AND e.occurred_at = s.occurred AND e.units = 1)::int AS matched
    FROM unnest($1::uuid[], $2::char(64)[], $3::char(64)[], $4::text[], $5::text[], $6::timestamptz[])
      AS s(tenant_id, source_key, digest, kind, dimension, occurred)
    LEFT JOIN platform_metering_events e ON e.tenant_id = s.tenant_id AND e.source_event_key = s.source_key`,
  ['tenantId', 'sourceEventKey', 'payloadDigest', 'eventType', 'dimension', 'occurredAt']
    .map(key => expected.map(item => item[key])));
  const { matched, missing } = result.rows[0];
  if (result.rows.length !== 1 || ![matched, missing].every(n => Number.isSafeInteger(n) && n >= 0)
    || matched + missing > expected.length) refuse();
  return Object.freeze({ observedAt: now.toISOString(), matched, missing, conflicts: expected.length - matched - missing });
}

async function replayVerifiedUsage({ pool, candidates, now, deadline,
  securityEpoch, segmentId, platformAuditHmacSecret }) {
  const recorder = recorderFor(pool, createPostgresPlatformAuditRepository(pool, {
    hmacSecret: platformAuditHmacSecret, segment: { id: segmentId, environment: 'int', deploymentEpoch: securityEpoch },
  }), now);
  let recorded = 0, duplicates = 0;
  for (const event of candidates) {
    const record = producer(event, recorder);
    if (!record) continue;
    if (performance.now() >= deadline) throw new Error('USAGE_TIMEOUT');
    const receipt = await record(sourceInput(event));
    if (receipt.status === 'recorded') recorded++;
    else duplicates++;
  }
  if (performance.now() >= deadline) throw new Error('USAGE_TIMEOUT');
  return Object.freeze({ recorded, duplicates });
}
