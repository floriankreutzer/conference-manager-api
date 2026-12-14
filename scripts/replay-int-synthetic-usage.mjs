import { replaySyntheticUsage } from './support/protected-product-collector.mjs';
import { withSyntheticUsageOwner } from './support/synthetic-usage-owner.mjs';

try {
  if (process.env.PROTECTED_USAGE_OPERATION !== 'replay-current-synthetic-month') throw new Error('REFUSED');
  await withSyntheticUsageOwner(process.env, replaySyntheticUsage);
  process.stdout.write('PROTECTED_USAGE_REPLAY_FINISHED\n');
} catch {
  process.stderr.write('PROTECTED_USAGE_REPLAY_REFUSED\n');
  process.exitCode = 1;
}
