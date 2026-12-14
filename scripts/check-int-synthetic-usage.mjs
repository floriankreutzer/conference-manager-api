import { inspectSyntheticUsage } from './support/protected-product-collector.mjs';
import { withSyntheticUsageOwner } from './support/synthetic-usage-owner.mjs';

try {
  if (process.env.PROTECTED_USAGE_OPERATION !== 'inspect-current-synthetic-month') throw new Error('REFUSED');
  const summary = await withSyntheticUsageOwner(process.env, inspectSyntheticUsage);
  process.stdout.write(JSON.stringify(summary) + '\n');
  if (summary.conflicts || summary.missing || !summary.matched) process.exitCode = 2;
} catch {
  process.stderr.write('PROTECTED_USAGE_INSPECTION_REFUSED\n');
  process.exitCode = 1;
}
