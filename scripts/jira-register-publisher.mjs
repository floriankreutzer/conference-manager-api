import { registerTransport } from './jira-register-transport.mjs';
import { readJiraRegister } from './jira-register-reader.mjs';
import { beginGithubPrInventory } from './jira-github-inventory.mjs';
import { proposeJiraPrRegister } from './jira-pr-register.mjs';
import { canonicalJiraRegister, createPostgresJiraRegisterJournal } from './jira-register-journal.mjs';
import { startJiraRegisterWrite, observeJiraRegisterWrite } from './jira-register-write-transport.mjs';
import { withJiraIssueLock } from './jira-issue-lock.mjs';

const failureStages = new Set(['issue_lock', 'issue_unlock', 'jira_read', 'journal_read', 'provenance',
  'inventory', 'proposal', 'recollection', 'drift', 'write_reserve', 'journal_prepare', 'write_submit',
  'receipt_attach', 'receipt_read', 'receipt_observe', 'journal_confirm', 'requests', 'total_bytes',
  'response_bytes', 'deadline']);

export function validateRegisterFailure(value) {
  if (!failureStages.has(value)) throw failure();
  return value;
}

const failure = () => new Error('JIRA_REGISTER_PUBLISH_UNVERIFIED');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const timeless = ({ startedAt: _start, collectedAt: _end, ...value }) => value;
const digest = scope => scope === null ? null : canonicalJiraRegister(scope).digest;
const outcome = (result, writeSubmitted) => Object.freeze({ result, writeSubmitted, readinessAuthorized: false });

/**
 * Trusted integration composition. Pool is a bounded, TLS-verified, isolated
 * operator pool, never application/customer credentials. No CLI or trigger.
 */
async function publishLockedRegister({ cloudId, email, token, githubToken, issueKey, pool, fetchImpl = fetch }, diagnostic) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55000);
  const transport = registerTransport(fetchImpl, controller.signal, reason => { diagnostic.limit ??= reason; });
  const jiraOptions = { cloudId, email, token, issueKey, fetchImpl: transport.jira };
  const githubOptions = { token: githubToken, fetchImpl: transport.github };
  const journal = createPostgresJiraRegisterJournal(pool);
  try {
    diagnostic.stage = 'jira_read';
    const jira = await readJiraRegister(jiraOptions);
    const binding = { cloudId, issueKey, issueId: jira.issueId };
    diagnostic.stage = 'journal_read';
    const current = await journal.read(binding);
    if (controller.signal.aborted) throw failure();
    const recover = async (pending, writeSubmitted) => {
      if (controller.signal.aborted) throw failure();
      diagnostic.stage = 'receipt_read';
      const receipt = await journal.readWriteReceipt({ ...binding, digest: pending.digest });
      if (receipt.taskId === null || controller.signal.aborted) throw failure(); // Quarantine unknown dispatch; never replay.
      diagnostic.stage = 'receipt_observe';
      const observation = await observeJiraRegisterWrite({ ...jiraOptions, issueId: jira.issueId,
        taskId: receipt.taskId, expectedScope: pending.scope });
      if (!observation.completed) return outcome('JIRA_REGISTER_TASK_PENDING', writeSubmitted);
      if (controller.signal.aborted) throw failure();
      diagnostic.stage = 'journal_confirm';
      await journal.confirm({ ...binding, observedScope: observation.scope });
      if (controller.signal.aborted) throw failure();
      return outcome('JIRA_REGISTER_CONFIRMED', writeSubmitted);
    };
    if (current?.state === 'pending') return await recover(current, false);
    diagnostic.stage = 'provenance';
    if (digest(jira.scope) !== (current?.digest ?? null)) throw failure();
    if (jira.issueStatus !== 'in Review') return outcome('JIRA_REGISTER_ISSUE_NOT_IN_REVIEW', false);
    diagnostic.stage = 'inventory';
    const { inventory, recollect } = await beginGithubPrInventory(githubOptions);
    diagnostic.stage = 'proposal';
    const proposal = proposeJiraPrRegister({ issueKey, previous: current?.scope ?? null, inventory });
    diagnostic.stage = 'recollection';
    const [finalJira, finalInventory] = await Promise.all([
      readJiraRegister(jiraOptions), recollect(),
    ]);
    diagnostic.stage = 'drift';
    if (!same(jira, finalJira) || !same(timeless(inventory), timeless(finalInventory))
      || controller.signal.aborted) throw failure();
    if (!proposal.changed) return outcome('JIRA_REGISTER_UNCHANGED', false);
    transport.requireWriteReserve();
    diagnostic.stage = 'journal_prepare';
    const prepared = await journal.prepare({ ...binding, scope: proposal.scope,
      expectedDigest: current?.digest ?? null, claimWrite: true });
    if (controller.signal.aborted) throw failure();
    if (prepared.writeClaimed !== true) return await recover(prepared, false);
    // Only this freshly committed claim can submit one conditional provider task.
    diagnostic.stage = 'write_submit';
    const receipt = await startJiraRegisterWrite({ ...jiraOptions, issueId: jira.issueId,
      expectedScope: current?.scope ?? null, nextScope: prepared.scope });
    if (controller.signal.aborted) throw failure();
    diagnostic.stage = 'receipt_attach';
    await journal.attachWriteReceipt({ ...binding, digest: prepared.digest, taskId: receipt.taskId });
    return await recover(prepared, true);
  } catch {
    if (controller.signal.aborted) diagnostic.limit ??= 'deadline';
    // The failure intentionally does not assert writeSubmitted=false. Pending
    // intents/receipts, not an error or timeout, determine later recovery actions.
    throw failure();
  } finally {
    controller.abort();
    clearTimeout(timer);
  }
}

export async function publishJiraRegister(options = {}) {
  const diagnostic = { stage: 'issue_lock' };
  try {
    return await withJiraIssueLock(options, async lease => {
      const result = await publishLockedRegister({ ...options, pool: lease.pool,
        fetchImpl: (url, request) => {
          lease.assertActive();
          return (options.fetchImpl ?? fetch)(url, { ...request,
            signal: AbortSignal.any([lease.signal, request.signal]) });
        } }, diagnostic);
      diagnostic.stage = 'issue_unlock';
      return result;
    });
  } catch {
    // The lock intentionally erases exception details. Only emit our local closed stage.
    options.onRegisterFailure?.(validateRegisterFailure(diagnostic.limit ?? diagnostic.stage));
    throw failure();
  }
}
