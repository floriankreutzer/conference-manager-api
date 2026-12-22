import assert from 'node:assert/strict';
import test from 'node:test';
import { beginGithubPrInventory, collectGithubPrInventory } from '../scripts/jira-github-inventory.mjs';

const token = 'test-only-credential';
const repos = ['floriankreutzer/conference-manager', 'floriankreutzer/conference-manager-api'];
const pr = (repository, number = 1) => ({ number, title: 'CO-296 sample', draft: true, state: 'open',
  base: { repo: { full_name: repository } }, head: { sha: 'a'.repeat(40), ref: 'CO-296-sample' } });
const response = (value) => new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json' } });

test('authenticated fixed-origin inventory covers both repositories and an empty terminal page', async () => {
  const calls = [];
  const result = await collectGithubPrInventory({ token, fetchImpl: async (url, options) => {
    calls.push(url);
    assert.equal(options.headers.Authorization, `Bearer ${token}`);
    assert.equal(options.redirect, 'error');
    assert.equal(new URL(url).origin, 'https://api.github.com');
    const repository = repos.find((repo) => url.includes(`/repos/${repo}/pulls?`));
    assert.ok(repository);
    return response(url.endsWith('page=1') ? [pr(repository)] : []);
  } });
  assert.equal(calls.length, 4);
  assert.equal(result.inventories.length, 2);
  assert.equal(result.pullRequests[0].draft, true);
  assert.equal(result.pullRequests[0].merged, undefined);
  assert.equal(result.eligible, undefined);
  assert.equal(JSON.stringify(result).includes(token), false);
});

for (const status of [301, 401, 403, 429, 500]) {
  test(`rejects HTTP ${status} without leaking payload`, async () => {
    await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () =>
      new Response(token, { status }) }), { message: 'GITHUB_INVENTORY_UNVERIFIED' });
  });
}
for (const [name, mutate] of Object.entries({
  'unknown draft': (p) => { delete p.draft; },
  'foreign base': (p) => { p.base.repo.full_name = 'other/private'; },
  'bad SHA': (p) => { p.head.sha = 'main'; },
  'missing number': (p) => { delete p.number; },
})) {
  test(`rejects ${name}`, async () => {
    const value = pr(repos[0]);
    mutate(value);
    await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () => response([value]) }),
      { message: 'GITHUB_INVENTORY_UNVERIFIED' });
  });
}
test('rejects repeated page rather than returning a partial inventory', async () => {
  await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () => response([pr(repos[0])]) }),
    { message: 'GITHUB_INVENTORY_UNVERIFIED' });
});
test('missing credentials never call transport', async () => {
  await assert.rejects(collectGithubPrInventory({ fetchImpl: () => assert.fail('called') }),
    { message: 'GITHUB_INVENTORY_UNVERIFIED' });
});
test('transport exception is redacted', async () => {
  await assert.rejects(collectGithubPrInventory({ token, fetchImpl: () => { throw new Error(token); } }),
    { message: 'GITHUB_INVENTORY_UNVERIFIED' });
});
test('rejects oversized response', async () => {
  await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () => response('x'.repeat(4194304)) }),
    { message: 'GITHUB_INVENTORY_UNVERIFIED' });
});

test('fresh per-page revalidation is isolated from callers and always checks terminal pages', async () => {
  const calls = [];
  const tag = '"' + 'a'.repeat(64) + '"';
  const { inventory, recollect } = await beginGithubPrInventory({ token, fetchImpl: async (url, { headers }) => {
    calls.push(url);
    const repo = repos.find(name => url.includes(`/repos/${name}/`));
    assert.equal(headers['Cache-Control'], 'no-cache');
    assert.equal(headers['Accept-Encoding'], 'identity');
    if (!url.endsWith('page=1')) {
      assert.equal(headers['If-None-Match'], undefined);
      return response([]);
    }
    if (calls.length > 4) {
      assert.equal(headers['If-None-Match'], tag);
      if (repo === repos[0]) return new Response(null, { status: 304, headers: { etag: tag } });
      return response([pr(repo, 2)]);
    }
    return new Response(JSON.stringify([pr(repo)]), { headers: { etag: tag, 'content-type': 'application/json' } });
  } });
  inventory.pullRequests[0].number = 999;
  const fresh = await recollect();
  assert.deepEqual(calls.slice(4), calls.slice(0, 4));
  assert.deepEqual(fresh.pullRequests.map(row => row.number), [1, 2]);
  assert.equal(JSON.stringify(fresh).includes(tag), false);
});

test('reject unsolicited, mismatched and weak 304s and never fall back to stale rows after errors', async () => {
  const tag = '"' + 'b'.repeat(64) + '"';
  for (const [first, second, status] of [[tag, '"other"', 304], [tag, '', 304], ['W/' + tag, 'W/' + tag, 304],
    ['*', '*', 304], [tag, tag, 403], [tag, tag, 500]]) {
    let calls = 0;
    const { recollect } = await beginGithubPrInventory({ token, fetchImpl: async (url, { headers }) => {
      if (++calls > 4) {
        assert.equal(headers['If-None-Match'], first === tag ? tag : undefined);
        return new Response(null, { status, headers: { etag: second } });
      }
      const repo = repos.find(name => url.includes(`/repos/${name}/`));
      return new Response(JSON.stringify(url.endsWith('page=1') ? [pr(repo)] : []),
        { headers: { etag: first, 'content-type': 'application/json' } });
    } });
    await assert.rejects(recollect(), { message: 'GITHUB_INVENTORY_UNVERIFIED' });
    assert.equal(calls, 5);
  }
  await assert.rejects(beginGithubPrInventory({ token, fetchImpl: async () =>
    new Response(null, { status: 304, headers: { etag: tag } }) }), { message: 'GITHUB_INVENTORY_UNVERIFIED' });
});

test('only strict JSON and well-formed UTF-8 count as validated inventory data', async () => {
  const valid = Buffer.from(JSON.stringify([pr(repos[0])]));
  const invalid = Buffer.from(valid);
  invalid[invalid.indexOf('sample')] = 255;
  for (const [media, body] of [['application/jsonp', valid], ['text/plain; application/json', valid],
    ['application/json, application/json', valid], ['application/json; charset=utf-16', valid],
    ['application/json; charset=utf-8; charset=utf-8', valid], ['application/json', invalid],
    ['application/json', Buffer.concat([Buffer.from([239, 187, 191]), valid])]]) {
    let count = 0;
    await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () => ++count === 1
      ? new Response(body, { headers: { 'content-type': media } }) : response([]) }), { message: 'GITHUB_INVENTORY_UNVERIFIED' });
    assert.equal(count, 1);
  }
});

test('inventory checks the decoded byte limit on valid multibyte pages and cancels stalled cleanup', async () => {
  const data = JSON.stringify([{ ...pr(repos[0]), title: 'ä' }]);
  const headers = { 'content-type': 'Application/JSON; charset=UTF-8' };
  const page = Buffer.from(data.padEnd(4194304 - 1));
  assert.equal(page.length, 4194304);
  let count = 0;
  const ok = await collectGithubPrInventory({ token,
    fetchImpl: async () => ++count === 1 ? new Response(page, { headers }) : response([]) });
  assert.equal(ok.pullRequests[0].title, 'ä');
  for (const status of [200, 403, 415]) {
    let cancelled = false;
    const body = new ReadableStream({
      start(controller) { controller.enqueue(page); controller.enqueue(Buffer.from(' ')); },
      cancel() { cancelled = true; return new Promise(() => {}); },
    });
    await assert.rejects(collectGithubPrInventory({ token, fetchImpl: async () =>
      new Response(body, status === 415 ? { status: 200 } : { status, headers }) }), { message: 'GITHUB_INVENTORY_UNVERIFIED' });
    assert.ok(cancelled);
  }
});
