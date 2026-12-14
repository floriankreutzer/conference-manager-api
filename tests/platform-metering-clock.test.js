import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlatformMeteringService } from '../src/platform/application/metering-service.js';

const tenantId = 'c1111111-1111-4111-8111-111111111111';
const june = '2026-06-01T00:00:00.000Z';
const july = '2026-07-01T00:00:00.000Z';
const range = { operatorContext: {}, tenantId, fromPeriodStart: june, toPeriodStart: july };

function reconciliation({ futureRead, rollbackRead } = {}) {
  const writes = [];
  let now = Date.parse('2026-07-05T00:00:00.000Z');
  const unused = () => assert.fail('Unexpected operation');
  const policy = { authorize: () => true };
  const service = createPlatformMeteringService({
    authorizationPolicy: policy, tenantTargetPolicy: policy, usageEventSourcePolicy: policy,
    auditService: { createEvent: unused }, clock: () => now,
    repository: {
      readPeriod: unused, recordEvent: unused, setOperationalQuota: unused,
      async reconcilePeriods(batch) {
        writes.push(batch);
        return { status: 'reconciled', periodCount: batch.periods.length };
      },
    },
    usageSource: {
      async readPeriod({ periodStart }) {
        now += periodStart === rollbackRead ? -5 : 5;
        const measuredAt = new Date(now + (periodStart === futureRead ? 1 : 0)).toISOString();
        return { dataState: 'partial', measuredAt, eventWatermark: measuredAt,
          values: { active_users: null, active_rooms: null, requests_created: 1,
            bookings_confirmed: null, integration_operations: null } };
      },
    },
  });
  return { service, writes };
}

test('CO-84 source observations made during a read precede the single batch reconciliation time', async () => {
  const { service, writes } = reconciliation();
  const result = await service.backfillUsagePeriods(range);
  assert.equal(writes.length, 1);
  assert.equal(result.reconciledAt, '2026-07-05T00:00:00.010Z');
  assert.equal(writes[0].reconciledAt, result.reconciledAt);
  assert.deepEqual(result.periods.map(p => p.eventWatermark),
    ['2026-07-05T00:00:00.005Z', '2026-07-05T00:00:00.010Z']);
  const one = await service.reconcileUsagePeriod({ operatorContext: {}, tenantId, periodStart: july });
  assert.equal(one.reconciledAt, '2026-07-05T00:00:00.015Z');
});

test('CO-84 later reads cannot legitimize a future source clock or a server clock regression', async () => {
  for (const options of [{ futureRead: june }, { futureRead: july }, { rollbackRead: july }]) {
    const { service, writes } = reconciliation(options);
    await assert.rejects(service.backfillUsagePeriods(range), /PLATFORM_METERING_EVENT_WATERMARK_INVALID/);
    assert.deepEqual(writes, []);
  }
});
