import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { migrateUp } from '../scripts/db-migrations.mjs';
import { loadDatabaseConfig } from '../src/config.js';
import { createPostgresPool } from '../src/persistence/postgres/pool.js';
import { createPostgresPlatformMeteringRepository, createPostgresPlatformUsageSource }
  from '../src/persistence/postgres/platform-metering-repository.js';
import { createPlatformMeteringService } from '../src/platform/application/metering-service.js';

test('CO-84 real PostgreSQL source and service persist a bounded partial observation after the read', async t => {
  const pool = createPostgresPool({ mode: 'test', ...loadDatabaseConfig(process.env, 'test') });
  t.after(() => pool.end());
  await migrateUp(pool);
  const tenantId = randomUUID();
  await pool.query("INSERT INTO tenants(id, display_name, status) VALUES ($1, 'Clock fixture', 'active')", [tenantId]);
  const start = (await pool.query("SELECT date_trunc('month', now(), 'UTC') AS start")).rows[0].start;
  const periodStart = start.toISOString();
  const source = createPostgresPlatformUsageSource(pool, { counterProducersReady: false });
  let appTime = start.getTime();
  let audits = 0;
  const repository = createPostgresPlatformMeteringRepository(pool, {
    auditRepository: { async appendWithClient(_client, event, scope) {
      assert.equal(scope.expectedTargetTenantId, tenantId);
      assert.equal(event.targetTenantId, tenantId);
      audits++;
      return { sequence: audits };
    } },
  });
  const policy = { authorize: () => true };
  const service = createPlatformMeteringService({
    repository, clock: () => appTime, tenantTargetPolicy: policy, authorizationPolicy: policy,
    usageEventSourcePolicy: policy, auditService: { createEvent: input => input },
    usageSource: { async readPeriod(input) {
      const reading = await source.readPeriod(input);
      appTime = Date.parse(reading.measuredAt) + 1;
      return reading;
    } },
  });
  const result = await service.reconcileUsagePeriod({ operatorContext: {}, tenantId, periodStart });
  const saved = await repository.readPeriod({ tenantId, periodStart });
  assert.equal(audits, 1);
  assert.equal(saved.dataState, 'partial');
  assert.equal(saved.reconciledAt, result.reconciledAt);
  assert.equal(Date.parse(saved.measuredAt), appTime - 1);
  assert.equal(saved.measuredAt, result.periods[0].eventWatermark);
  assert.deepEqual(saved.values, { active_users: 0, active_rooms: 0,
    requests_created: null, bookings_confirmed: null, integration_operations: null });
});
