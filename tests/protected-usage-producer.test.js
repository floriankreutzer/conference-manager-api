import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

test('CO-84 replay CLI refuses selectors, other environments, real data and absent owner binding', () => {
  const fixed = { PROTECTED_ENVIRONMENT: 'int', PROTECTED_PRODUCT_DATA_PROFILE: 'synthetic',
    PROTECTED_USAGE_OPERATION: 'replay-current-synthetic-month' };
  for (const [changes, args = []] of [[{}, ['--tenant=private-marker']], [{ PROTECTED_ENVIRONMENT: 'prod' }],
    [{ PROTECTED_PRODUCT_DATA_PROFILE: 'real' }], [{ PROTECTED_USAGE_OPERATION: '' }], [{}]]) {
    const result = spawnSync(process.execPath, ['scripts/replay-int-synthetic-usage.mjs', ...args], {
      encoding: 'utf8', env: { ...fixed, ...changes }, timeout: 10000,
    });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'PROTECTED_USAGE_REPLAY_REFUSED\n');
  }
});

test('CO-84 inspection rejects write intent, selectors, real profiles and missing owner configuration', () => {
  const fixed = { PROTECTED_ENVIRONMENT: 'int', PROTECTED_PRODUCT_DATA_PROFILE: 'synthetic',
    PROTECTED_USAGE_OPERATION: 'inspect-current-synthetic-month' };
  for (const [changes, args = []] of [[{}, ['--tenant=private-marker']], [{ PROTECTED_ENVIRONMENT: 'prod' }],
    [{ PROTECTED_PRODUCT_DATA_PROFILE: 'real' }], [{ PROTECTED_USAGE_OPERATION: 'replay-current-synthetic-month' }], [{}]]) {
    const result = spawnSync(process.execPath, ['scripts/check-int-synthetic-usage.mjs', ...args], {
      encoding: 'utf8', env: { ...fixed, ...changes }, timeout: 10000,
    });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'PROTECTED_USAGE_INSPECTION_REFUSED\n');
  }
});
