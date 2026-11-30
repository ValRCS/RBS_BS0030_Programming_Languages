'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { controlledLookup } = require('../fixtures/controlled-lookup.cjs');
const { batch } = require('../work/batch.cjs');
const turn = () => new Promise(resolve => setImmediate(resolve));
test('empty input and invalid limit', async () => {
  const api = controlledLookup();
  assert.deepEqual(await batch([], 2, { lookup: api.lookup }), []);
  assert.equal(api.active, 0);
  await assert.rejects(batch([1], 0, { lookup: api.lookup }));
});
test('bounded overlap, reversed completion, mixed failures, input order', { timeout: 2000 }, async () => {
  const api = controlledLookup();
  // Observe rejection immediately even if an assertion fails.
  const result = batch([3, -1, 2, 4], 2, { lookup: api.lookup });
  result.catch(() => {});
  await turn();
  assert.deepEqual(api.started, [3, -1]);
  api.release(-1);
  await turn();
  // A worker pool may refill immediately; batching may wait for 3.
  assert.ok(api.peak <= 2);
  api.release(3);
  await turn();
  assert.ok(api.pendingIds.includes(2));
  // Release all remaining requests; a sequential batch may need another turn.
  for (let i = 0; i < 4 && api.active; i++) {
    for (const id of [...api.pendingIds].reverse()) api.release(id);
    await turn();
  }
  const rows = await result;
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.map(x => x.status), ['fulfilled','rejected','fulfilled','fulfilled']);
  assert.deepEqual([rows[0].value.id, rows[2].value.id, rows[3].value.id], [3,2,4]);
  assert.match(String(rows[1].reason), /invalid id/);
  assert.equal(api.active, 0);
  assert.equal(api.peak, 2);
});
test('optional cancellation variant: abort drains active operations', {
  timeout: 2000, skip: process.env.A7_FRESHNESS_ONLY === '1'
}, async () => {
  const api = controlledLookup();
  const controller = new AbortController();
  const result = batch([1,2,3,4], 2, { lookup: api.lookup, signal: controller.signal });
  const rejected = assert.rejects(result, /abort/i);
  rejected.catch(() => {});
  await turn();
  assert.deepEqual(api.started, [1,2]);
  controller.abort();
  await rejected;
  assert.equal(api.active, 0);
  assert.deepEqual(api.started, [1,2]);
});
