import { GITHUB_INVENTORY_PAGE_BYTES } from './jira-github-inventory.mjs';
import { JIRA_REGISTER_RESPONSE_BYTES } from './jira-register-reader.mjs';

const MAX_BYTES = 32 * 1024 * 1024;
const MAX_REQUESTS = 128;
// Revalidation, pre-task and post-task register pairs, one task GET and one body-cancelled PUT.
const WRITE_READS = 7;

const failure = () => new Error('JIRA_REGISTER_TRANSPORT_UNVERIFIED');

// One budget per locked invocation, shared across both passes and the write path.
export function registerTransport(fetchImpl, signal, onLimit = () => {}) {
  let requests = 0;
  let bytes = 0;
  const exhausted = reason => {
    onLimit(reason);
    throw failure();
  };
  const transport = maxResponse => async (url, options) => {
    if (signal.aborted) throw failure();
    if (++requests > MAX_REQUESTS) exhausted('requests');
    const response = await fetchImpl(url, { ...options, signal: AbortSignal.any([signal, options.signal]) });
    if (response.redirected) {
      response.body?.cancel().catch(() => {});
      throw failure();
    }
    if (!response.body) return response;
    let responseBytes = 0;
    const body = response.body.pipeThrough(new TransformStream({ transform(chunk, stream) {
      bytes += chunk.byteLength;
      responseBytes += chunk.byteLength;
      if (responseBytes > maxResponse) exhausted('response_bytes');
      if (bytes > MAX_BYTES) exhausted('total_bytes');
      if (signal.aborted) throw failure();
      stream.enqueue(chunk);
    } }));
    return new Response(body, { status: response.status, headers: response.headers });
  };
  const requireWriteReserve = () => {
    if (signal.aborted) throw failure();
    if (requests + WRITE_READS + 1 > MAX_REQUESTS || bytes + WRITE_READS * JIRA_REGISTER_RESPONSE_BYTES > MAX_BYTES) {
      exhausted('write_reserve');
    }
  };
  return { jira: transport(JIRA_REGISTER_RESPONSE_BYTES), github: transport(GITHUB_INVENTORY_PAGE_BYTES), requireWriteReserve };
}
