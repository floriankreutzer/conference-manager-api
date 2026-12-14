import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { loadDatabaseConfig } from '../src/config.js';
import { createPostgresPool } from '../src/persistence/postgres/pool.js';
import { migrateUp } from '../scripts/db-migrations.mjs';
import { createPostgresAuditRepository } from '../src/persistence/postgres/audit-repository.js';
import { createPostgresPlatformAuditRepository } from '../src/persistence/postgres/platform-audit-repository.js';
import { createPostgresPlatformAuditSegmentInitializer } from '../src/persistence/postgres/platform-audit-segment-initializer.js';
import { createPostgresPlatformMeteringRepository } from '../src/persistence/postgres/platform-metering-repository.js';
import { PLATFORM_ENTRA_PROVIDER } from '../src/domain/identity-provider.js';
import { collectProtectedProductReport, inspectSyntheticUsage, replaySyntheticUsage }
  from '../scripts/support/protected-product-collector.mjs';

const TENANT_KEY = 't'.repeat(48), PLATFORM_KEY = 'p'.repeat(48);

test('CO-84 signed synthetic usage excludes failures, foreign generations, real customers and repeated delivery', async t => {
  const configuration={ mode: 'test', ...loadDatabaseConfig(process.env, 'test'), databasePoolMax: 1 };
  const pool=createPostgresPool(configuration),leasePool=createPostgresPool(configuration),control=createPostgresPool(configuration);
  t.after(()=>Promise.all([pool.end(),leasePool.end(),control.end()]));await migrateUp(pool);
  const epoch = randomUUID(), segmentId = randomUUID(), tenant = randomUUID(), owner = randomUUID(), generation = randomUUID();
  await pool.query("INSERT INTO protected_runtime_deployments(environment,security_epoch) VALUES('int',$1)", [epoch]);
  const role = (await pool.query('SELECT current_user AS role')).rows[0].role;
  const inventory = (await pool.query('SELECT platform_legacy_audit_inventory() AS inventory')).rows[0].inventory;
  const audit = createPostgresPlatformAuditRepository(pool, { hmacSecret: PLATFORM_KEY,
    segment: { id: segmentId, environment: 'int', deploymentEpoch: epoch } });
  const expected = { environment: 'int', segmentId, deploymentEpoch: epoch,
    legacyEventCount: Number(inventory.eventCount), inventoryDigest: inventory.digest };
  await createPostgresPlatformAuditSegmentInitializer(pool, { expected, expectedOfflineRole: role, auditRepository: audit })
    .initialize({ ...expected, approvalReference: 'QA-PRODUCT-COLLECTOR', correlationId: randomUUID() });
  const operator = randomUUID(), real = randomUUID(), request = randomUUID();
  await pool.query(`INSERT INTO platform_operators(id,provider,provider_tenant_reference,provider_subject_reference,roles)
    VALUES($1::uuid,$2,'synthetic-directory',$1::text,ARRAY['platform_tenant_operator'])`,[operator,PLATFORM_ENTRA_PROVIDER]);
  await pool.query(`INSERT INTO synthetic_tenant_generations(environment,id,operator_id,operator_security_version,security_epoch)
    VALUES('int',$1,$2,1,$3)`,[generation,operator,epoch]);
  for (const id of [tenant,real]) {
    await pool.query("INSERT INTO tenants(id,display_name,status) VALUES($1,'Usage fixture','active')",[id]);
    await pool.query("INSERT INTO users(tenant_id,id,display_name) VALUES($1,$2,'Owner')",[id,owner]);
  }
  await pool.query("INSERT INTO tenant_runtime_registry(environment,tenant_id,mode) VALUES('int',$1,'real')",[real]);
  await pool.query(`INSERT INTO tenant_runtime_registry(environment,tenant_id,mode,generation_id,operator_id,slot)
    VALUES('int',$1,'synthetic',$2,$3,'northwind')`,[tenant,generation,operator]);
  const companion = new Map();
  for (const slot of ['contoso','fabrikam']) {
    const id = randomUUID();
    companion.set(slot,id);
    await pool.query("INSERT INTO tenants(id,display_name,status) VALUES($1,'Usage companion','onboarding')",[id]);
    await pool.query(`INSERT INTO tenant_runtime_registry(environment,tenant_id,mode,generation_id,operator_id,slot)
      VALUES('int',$1,'synthetic',$2,$3,$4)`,[id,generation,operator,slot]);
  }
  await pool.query(`UPDATE synthetic_tenant_generations SET state='active', activated_at=clock_timestamp(),revision=revision+1
    WHERE id=$1`,[generation]);
  const tenantAudit = createPostgresAuditRepository(pool,{ hmacSecret: TENANT_KEY });
  const now = async () => (await pool.query("SELECT date_trunc('milliseconds',clock_timestamp()) AS at")).rows[0].at.toISOString();
  const input = { pool,leasePool,expectedOfflineRole: role, securityEpoch: epoch, dataProfile: 'synthetic',
    tenantAuditHmacSecret: TENANT_KEY,platformAuditHmacSecret: PLATFORM_KEY };
  const empty = await inspectSyntheticUsage(input);
  assert.deepEqual(empty, { observedAt: empty.observedAt, matched: 0, missing: 0, conflicts: 0 });
  const created = { tenantId: tenant, actorUserId: owner, action: 'request.created', targetType: 'request',
    targetId: request, previousState: null, newState: { status: 'Submitted', schemaVersion: 2, requestVersion: 1 },
    occurredAt: await now(), correlationId: randomUUID(), outcome: 'success',
    metadata: { operation: 'request_create' }, retentionClass: 'business' };
  const confirmation = { ...created,action: 'request.transition',previousState: { status: 'Submitted' },
    newState: { status: 'Confirmed' },metadata: { transition: 'confirm',reasonProvided: false } };
  const verify = { ...created,action: 'integration.verified',targetType: 'integration',targetId: randomUUID(),
    retentionClass: 'administrative',previousState: { provider: 'microsoft365',status: 'pending' },
    newState: { provider: 'microsoft365',status: 'connected' },metadata: { operation: 'verify' } };
  for (const event of [created, confirmation, verify, { ...verify, outcome: 'failure' },
    { ...created,tenantId: real }, { ...created, occurredAt: '2020-01-01T00:00:00.000Z' }]) {
    await tenantAudit.append({ ...event, correlationId: randomUUID() });
  }
  const count = async () => (await pool.query('SELECT count(*)::int AS count FROM platform_metering_events')).rows[0].count;
  await collectProtectedProductReport({ ...input, replay: true });
  for (const invalid of [{ dataProfile: 'real' },{ tenantAuditHmacSecret: 'z'.repeat(48) },
    { platformAuditHmacSecret: 'y'.repeat(48) },{ securityEpoch: randomUUID() },{ expectedOfflineRole: 'wrong_role' }]) {
    await assert.rejects(inspectSyntheticUsage({ ...input,...invalid }),/PROTECTED_PRODUCT_COLLECTION_REFUSED/);
    await assert.rejects(replaySyntheticUsage({ ...input,...invalid }),/PROTECTED_PRODUCT_COLLECTION_REFUSED/);
  }
  assert.equal(await count(),0);
  const inspect = async (matched, missing, conflicts = 0) => {
    const report = await inspectSyntheticUsage({ ...input, replay: true });
    assert.equal(new Date(report.observedAt).toISOString(), report.observedAt);
    assert.deepEqual(report, { observedAt: report.observedAt, matched, missing, conflicts });
  };
  await inspect(0, 3);
  assert.equal(await count(), 0);
  let attempts = 0;
  const interrupted = { query: (...args) => pool.query(...args), async connect() {
    const client = await pool.connect();
    return { async query(statement, ...args) {
      if (statement?.name === 'platform-metering-event-insert' && ++attempts === 2) throw new Error('INTERRUPTED');
      return client.query(statement, ...args);
    }, release: error => client.release(error) };
  } };
  await assert.rejects(replaySyntheticUsage({ ...input,pool: interrupted }),/PROTECTED_PRODUCT_COLLECTION_REFUSED/);
  assert.equal(attempts,2);
  assert.equal(await count(),0);
  assert.equal((await pool.query('SELECT 1 FROM platform_metering_periods')).rowCount,0);
  assert.deepEqual(await replaySyntheticUsage(input),{ recorded: 3,duplicates: 0 });
  assert.deepEqual(await replaySyntheticUsage(input),{ recorded: 0,duplicates: 3 });
  assert.equal(await count(),3);
  assert.deepEqual((await pool.query(`SELECT tenant_id,requests_created,bookings_confirmed,integration_operations,
    data_state FROM platform_metering_periods`)).rows,[{ tenant_id: tenant, requests_created: '1',
    bookings_confirmed: '1',integration_operations: '1',data_state: 'partial' }]);
  await inspect(3, 0);
  const current = createPostgresPlatformMeteringRepository(pool, { observeCurrentGauges: true,
    auditRepository: { async appendWithClient(client, evidence, { expectedTargetTenantId }) {
      assert.equal(expectedTargetTenantId, tenant);
      assert.equal(evidence, 'metering_read');
      return { sequence: 1 };
    } } });
  const periodStart = (await pool.query("SELECT date_trunc('month', now(), 'UTC') AS start")).rows[0].start.toISOString();
  const read = { tenantId: tenant, periodStart };
  const stored = await current.readPeriod(read);
  assert.equal(stored.values.active_users, null);
  const observed = await current.readPeriod({ ...read, auditEventFor: () => 'metering_read' });
  assert.equal(observed.dataState, 'partial');
  assert.equal(observed.reconciledAt, null);
  assert.deepEqual(observed.values, { active_users: 1, active_rooms: 0, requests_created: 1,
    bookings_confirmed: 1, integration_operations: 1 });
  assert.deepEqual(await current.readPeriod(read), stored);
  // A resubmission contributes to Product throughput but never creates a
  // second request in the usage ledger. A different Tenant can reuse the same
  // request ID without inheriting either confirmation or integration facts.
  const second=companion.get('contoso');
  await pool.query("INSERT INTO users(tenant_id,id,display_name) VALUES($1,$2,'Owner')",[second,owner]);
  const submitted={ ...created,tenantId: second,occurredAt: await now(),correlationId: randomUUID() };
  await tenantAudit.append(submitted);
  await tenantAudit.append({ ...submitted,action: 'request.transition',correlationId: randomUUID(),
    previousState: { status: 'Change Requested',requestVersion: 2 },
    newState: { status: 'Submitted',schemaVersion: 2,requestVersion: 3 },
    metadata: { operation: 'request_resubmit',transition: 'resubmit' } });
  await inspect(3, 1);
  const report=await collectProtectedProductReport(input);
  assert.equal(report.product.find(row=>row.id==='request_submitted').value,3);
  assert.equal(await count(),3);
  assert.deepEqual(await replaySyntheticUsage(input),{ recorded: 1,duplicates: 3 });
  assert.deepEqual(await replaySyntheticUsage(input),{ recorded: 0,duplicates: 4 });
  await inspect(4, 0);
  const projected=await current.readPeriod({ tenantId: second,periodStart });
  assert.equal(projected.dataState,'partial');
  assert.equal(projected.reconciledAt,null);
  assert.deepEqual(projected.values,{ active_users: null,active_rooms: null,requests_created: 1,
    bookings_confirmed: null,integration_operations: null });
  assert.deepEqual(await current.readPeriod(read),stored);
  assert.equal((await pool.query('SELECT 1 FROM platform_metering_periods WHERE tenant_id=ANY($1::uuid[])',
    [[real,companion.get('fabrikam')]])).rowCount,0);
  assert.equal(await count(),4);
  // A new signed creation has a pre-existing, contradictory ledger entry.
  // Capture the derived key in this disposable database only.
  await tenantAudit.append({ ...submitted, targetId: randomUUID(), occurredAt: await now(), correlationId: randomUUID() });
  let readOnly = false;
  const probePool = { query: (...args) => pool.query(...args), async connect() {
    const client = await pool.connect();
    return { async query(statement, ...args) {
      if (statement?.text?.includes('LEFT JOIN platform_metering_events')) {
        readOnly = (await client.query('SHOW transaction_read_only')).rows[0].transaction_read_only === 'on';
        const [tenants, keys] = statement.values;
        const key = keys[tenants.lastIndexOf(second)];
        await control.query(`INSERT INTO platform_metering_events (tenant_id, source_event_key, payload_digest,
          event_type, dimension, units, occurred_at, recorded_at, period_start, period_end, retain_until)
          SELECT tenant_id, $2, $3, event_type, dimension, units, occurred_at, recorded_at, period_start, period_end,
            retain_until + interval '1 day' FROM platform_metering_events WHERE tenant_id=$1`,
        [second, key, '0'.repeat(64)]);
      }
      return client.query(statement, ...args);
    }, release: error => client.release(error) };
  } };
  const before = await inspectSyntheticUsage({ ...input, pool: probePool });
  assert.equal(readOnly, true);
  assert.equal(before.missing, 1);
  await inspect(4, 0, 1);
  await assert.rejects(replaySyntheticUsage(input), /PROTECTED_PRODUCT_COLLECTION_REFUSED/);
  assert.deepEqual(await current.readPeriod({ tenantId: second, periodStart }), projected);
  await pool.query(`UPDATE tenants SET status='archived' WHERE id IN
    (SELECT tenant_id FROM tenant_runtime_registry WHERE generation_id=$1)`,[generation]);
  await pool.query(`UPDATE synthetic_tenant_generations SET state='archived',archived_at=clock_timestamp(),revision=revision+1
    WHERE id=$1`,[generation]);
  await assert.rejects(replaySyntheticUsage(input),/PROTECTED_PRODUCT_COLLECTION_REFUSED/);
  await assert.rejects(inspectSyntheticUsage(input),/PROTECTED_PRODUCT_COLLECTION_REFUSED/);
  assert.equal(await count(),5);
});
