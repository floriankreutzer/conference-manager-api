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

export async function exerciseRestrictedRecovery({
  pool,platform,restricted,owner,protection,session,audit,authorizationPolicy,afterRollback,
}) {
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
  const { action,recoveryContextId,state }=await service.previewUserSessionRevocation(target);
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
  // First force a rollback after both audit writes, then verify the committed path separately.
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
  await afterRollback();
  // Use a separate observer pool. Neither an uncommitted write nor a cached
  // service result can satisfy these durable assertions.
  const snapshot=async()=>{
    const result=await pool.query(`
      SELECT u.security_version::int AS revision, s.revoked_at IS NOT NULL AS revoked,
        c.used_at IS NOT NULL AS consumed,
        (SELECT count(*)::int FROM platform_operation_receipts WHERE operator_id=$5
          AND target_tenant_id=$1 AND idempotency_key=$6 AND operation=$7) AS receipts,
        (SELECT count(*)::int FROM audit_events WHERE tenant_id=$1 AND correlation_id=$8) AS tenant_audits,
        (SELECT count(*)::int FROM platform_audit_events WHERE target_tenant_id=$1
          AND operator_id=$5 AND correlation_id=$8) AS platform_audits
      FROM users u JOIN sessions s ON s.tenant_id=u.tenant_id AND s.user_id=u.id
      JOIN platform_recovery_contexts c ON c.tenant_id=u.tenant_id AND c.target_id=u.id
      WHERE u.tenant_id=$1 AND u.id=$2 AND s.id=$3 AND c.id=$4 AND c.operator_id=$5`,
    [tenantId,targetUserId,session.principal.session.id,recoveryContextId,operatorId,input.idempotencyKey,
      action,input.correlationId]);
    assert.equal(result.rowCount,1);
    return result.rows[0];
  };
  const before=await snapshot();
  assert.deepEqual(before,{ revision: state.userRevision,revoked: false,consumed: false,
    receipts: 0,tenant_audits: 0,platform_audits: 0 });
  const committed=await withPostgresTransaction(platform,()=>service.revokeUserSessions(input));
  assert.equal(committed.outcome,'updated');
  assert.deepEqual(committed.result,{ status: 'revoked',revokedSessionCount: 1,securityRevision: before.revision+1 });
  const after=await snapshot();
  assert.deepEqual(after,{ revision: before.revision+1,revoked: true,consumed: true,
    receipts: 1,tenant_audits: 1,platform_audits: 1 });
  assert.deepEqual(await service.revokeUserSessions(input),{ ...committed,outcome: 'idempotent' });
  await assert.rejects(service.revokeUserSessions({ ...input,reason: 'Changed request' }),
    { code: 'PLATFORM_IDEMPOTENCY_KEY_CONFLICT' });
  await assert.rejects(service.revokeUserSessions({ ...input,idempotencyKey: randomUUID() }),
    { code: 'PLATFORM_RECOVERY_CONTEXT_INVALID' });
  assert.deepEqual(await snapshot(),after);
}
