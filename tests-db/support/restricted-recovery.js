import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createPlatformTenantTargetPolicy } from '../../src/platform/identity/tenant-target-policy.js';
import { createPostgresPlatformOperatorRepository } from '../../src/persistence/postgres/platform-operator-repository.js';
import { createAuditService } from '../../src/audit/audit-service.js';
import { createAuthorizationPolicy } from '../../src/authorization/policy.js';
import { createPlatformAuditService } from '../../src/platform/audit/audit-service.js';
import { createPlatformOperationEvidenceFactory } from '../../src/persistence/postgres/platform-operations-evidence.js';
import { createPostgresPlatformRecoveryRepository } from '../../src/persistence/postgres/platform-operations-recovery-repository.js';
import { createPostgresPlatformOperationReceiptRepository } from '../../src/persistence/postgres/platform-operations-repository.js';
import { createPlatformRecoveryOperationsService } from '../../src/platform/application/recovery-operations-service.js';
import { asPlatformHttpError } from '../../src/platform/http/errors.js';
import { withPostgresTransaction } from '../../src/persistence/postgres/transaction.js';
import { platformRecoveryExecutionRoleGrantPlan } from '../../scripts/support/protected-runtime-role-grants.mjs';

export async function exerciseRestrictedRecovery({ pool,platform,restricted,owner,protection,session,audit,authorizationPolicy }) {
  const { operatorId,providerIdentity,roles,permissions,securityVersion,targetScope }=owner.current().principal;
  const { principal }=await owner.sessions.issue({ operatorId,providerIdentity,roles,permissions,securityVersion,targetScope,
    assurance: { level: 'step_up',authenticationContext: 'synthetic-strong-proof',authenticatedAt: new Date().toISOString() } },
  { correlationId: randomUUID() });
  const operatorRepository=createPostgresPlatformOperatorRepository(platform,
    { auditRepository: owner.auditRepository,protectedRuntime: protection });
  const tenantTargetPolicy=createPlatformTenantTargetPolicy({ operatorRepository });
  const operationEvidenceFactory=createPlatformOperationEvidenceFactory({
    tenantAuditService: createAuditService({ repository: audit,authorizationPolicy: createAuthorizationPolicy() }),
    platformAuditService: createPlatformAuditService({ repository: owner.auditRepository,authorizationPolicy,tenantTargetPolicy }) });
  const repository=createPostgresPlatformRecoveryRepository(platform,{ tenantAuditRepository: audit,
    platformAuditRepository: owner.auditRepository,onboardingRepository: { unbindActiveWithClient: assert.fail },
    tenantLifecycleRepository: { changeStatusWithClient: assert.fail },cursorSecret: 'v'.repeat(48),protectedRuntime: protection });
  const service=createPlatformRecoveryOperationsService({ ...repository,platformAuthorizationPolicy: authorizationPolicy,
    tenantTargetPolicy,operationEvidenceFactory,lifecyclePolicy: { requireTransition: assert.fail },
    operationReceiptReader: createPostgresPlatformOperationReceiptRepository(platform) });
  const { tenantId,userId: targetUserId }=session.principal;
  const target={ operatorContext: principal,tenantId,targetUserId,correlationId: randomUUID() };
  const { action,recoveryContextId }=await service.previewUserSessionRevocation(target);
  const input={ ...target,recoveryContextId,reason: 'Isolated recovery regression',correlationId: randomUUID(),
    confirmation: { action,tenantId },idempotencyKey: randomUUID() };
  await assert.rejects(service.revokeUserSessions(input),error=>{
    const http=asPlatformHttpError(error);
    return http.statusCode===503 && http.code==='PLATFORM_RECOVERY_EXECUTION_UNAVAILABLE';
  });
  const plan=platformRecoveryExecutionRoleGrantPlan({ ...protection,segmentId: randomUUID() });
  for (const statement of plan.statements) await pool.query(statement);
  for (const sql of ['SELECT operator_security_version FROM platform_recovery_contexts',
    'UPDATE platform_recovery_contexts SET target_id=NULL WHERE false','DELETE FROM platform_recovery_contexts WHERE false']) {
    await assert.rejects(platform.query(sql),{ code: '42501' });
  }
  for (const sql of ['SELECT id FROM platform_recovery_contexts','UPDATE platform_recovery_contexts SET used_at=NULL']) {
    await assert.rejects(restricted.query(sql),{ code: '42501' });
  }
  const read=actor=>repository.recoveryContextReader.findForExecution({ authorization: { principal: actor },
    contextId: recoveryContextId });
  assert.equal(await read({ ...principal,operatorId: randomUUID() }),null);
  assert.equal((await read(principal)).used,false);
  // Model the enclosing proof transaction on the single restricted connection.
  // Roll back after checking both audit writes so the original logout fixture stays live.
  const rollback=new Error('FIXTURE_ROLLBACK');
  await assert.rejects(withPostgresTransaction(platform,async client=>{
    const result=await service.revokeUserSessions(input);
    assert.equal(result.outcome,'updated');
    assert.equal(result.result.revokedSessionCount,1);
    assert.equal((await read(principal)).used,true);
    assert.equal((await service.revokeUserSessions(input)).outcome,'idempotent');
    await assert.rejects(service.revokeUserSessions({ ...input,idempotencyKey: randomUUID() }),
      { code: 'PLATFORM_RECOVERY_CONTEXT_INVALID' });
    for (const table of ['audit_events','platform_audit_events']) {
      assert.equal((await client.query('SELECT 1 FROM '+table+' WHERE correlation_id=$1',[input.correlationId])).rowCount,1);
    }
    await assert.rejects(client.query('UPDATE platform_recovery_contexts SET used_at=NULL WHERE id=$1',[recoveryContextId]),
      { code: '55000' });
    throw rollback;
  }),error=>error===rollback);
  assert.equal((await read(principal)).used,false);
}
