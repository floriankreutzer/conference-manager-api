import { loadDatabaseConfig } from '../../src/config.js';
import { createPostgresPool } from '../../src/persistence/postgres/pool.js';
import { protectedRuntimeObservationDatabase } from './protected-runtime-observation-execution.mjs';

export async function withSyntheticUsageOwner(env, work) {
  if (process.argv.length !== 2 || env.PROTECTED_PRODUCT_DATA_PROFILE !== 'synthetic'
    || env.PROTECTED_ENVIRONMENT !== 'int') throw new Error('REFUSED');
  const database = protectedRuntimeObservationDatabase(env);
  const configuration = { mode: 'production', ...loadDatabaseConfig({
    DATABASE_URL: database.databaseUrl, DATABASE_SSL: 'verify-full', DATABASE_POOL_MAX: '1',
    DATABASE_CONNECTION_TIMEOUT_MS: '5000', DATABASE_STATEMENT_TIMEOUT_MS: '8000',
  }, 'production') };
  const pool = createPostgresPool(configuration);
  const leasePool = createPostgresPool(configuration);
  try {
    return await work({ pool, leasePool, expectedOfflineRole: database.expectedOfflineRole,
      securityEpoch: env.PROTECTED_OBSERVATION_SECURITY_EPOCH, dataProfile: 'synthetic',
      tenantAuditHmacSecret: env.PROTECTED_TENANT_AUDIT_HMAC_SECRET,
      platformAuditHmacSecret: env.PROTECTED_PLATFORM_AUDIT_HMAC_SECRET });
  } finally {
    await Promise.all([pool.end(), leasePool.end()]);
  }
}
