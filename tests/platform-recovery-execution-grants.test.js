import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { platformRecoveryExecutionRoleGrantPlan,platformRecoveryPreviewRoleGrantPlan }
  from '../scripts/support/protected-runtime-role-grants.mjs';

test('recovery execution is a separate fixed INT Platform-only column delta',()=>{
  const input={ environment: 'int',securityEpoch: randomUUID(),segmentId: randomUUID() };
  const suffix=' ON public."platform_recovery_contexts" TO "cm_protected_int_platform"';
  const plan=platformRecoveryExecutionRoleGrantPlan(input);
  assert.deepEqual(plan.statements,[
    'GRANT SELECT(id,operator_id,operation,tenant_id,target_id,state_binding,expires_at,used_at)'+suffix,
    'GRANT UPDATE(used_at)'+suffix,
  ]);
  assert.ok(Object.isFrozen(plan.statements));
  assert.doesNotMatch(platformRecoveryPreviewRoleGrantPlan(input).statements.join(' '),/SELECT|UPDATE/);
  for (const extra of [{ environment: 'prod' },{ environment: 'dev' },{ segmentId: null },{ securityEpoch: '' },
    { role: 'cm_protected_int_customer' },{ statements: [] }]) {
    assert.throws(()=>platformRecoveryExecutionRoleGrantPlan({ ...input,...extra }),/INSTALLATION_REFUSED/);
  }
});
