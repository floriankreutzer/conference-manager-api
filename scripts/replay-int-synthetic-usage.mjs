import { loadDatabaseConfig } from '../src/config.js';
import { createPostgresPool } from '../src/persistence/postgres/pool.js';
import { protectedRuntimeObservationDatabase } from './support/protected-runtime-observation-execution.mjs';
import { replaySyntheticUsage } from './support/protected-product-collector.mjs';

let pool, leasePool;
try {
  const env = process.env;
  if (process.argv.length !== 2 || env.PROTECTED_PRODUCT_DATA_PROFILE !== 'synthetic'
    || env.PROTECTED_ENVIRONMENT !== 'int' || env.PROTECTED_USAGE_OPERATION !== 'replay-current-synthetic-month') {
    throw new Error('REFUSED');
  }
  const database = protectedRuntimeObservationDatabase(env);
  const configuration = { mode: 'production', ...loadDatabaseConfig({
    DATABASE_URL: database.databaseUrl, DATABASE_SSL: 'verify-full', DATABASE_POOL_MAX: '1',
    DATABASE_CONNECTION_TIMEOUT_MS: '5000', DATABASE_STATEMENT_TIMEOUT_MS: '8000',
  }, 'production') };
  pool = createPostgresPool(configuration);
  leasePool = createPostgresPool(configuration);
  await replaySyntheticUsage({ pool, leasePool, expectedOfflineRole: database.expectedOfflineRole,
    securityEpoch: env.PROTECTED_OBSERVATION_SECURITY_EPOCH, dataProfile: 'synthetic',
    tenantAuditHmacSecret: env.PROTECTED_TENANT_AUDIT_HMAC_SECRET,
    platformAuditHmacSecret: env.PROTECTED_PLATFORM_AUDIT_HMAC_SECRET });
  process.stdout.write('PROTECTED_USAGE_REPLAY_FINISHED\n');
} catch {
  process.stderr.write('PROTECTED_USAGE_REPLAY_REFUSED\n');
  process.exitCode = 1;
} finally {
  await Promise.all([pool?.end(), leasePool?.end()]);
}
