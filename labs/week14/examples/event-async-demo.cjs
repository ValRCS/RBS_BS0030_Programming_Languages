'use strict';
const { EventEmitter } = require('node:events');
const assert = require('node:assert/strict');
const { controlledLookup } = require('../fixtures/controlled-lookup.cjs');
async function main() {
  const bus = new EventEmitter();
  const api = controlledLookup();
  let generation = 0;
  const displayed = [], tasks = [];
  async function onSearch(id) {
    const mine = ++generation;
    const result = await api.lookup(id);
    if (mine === generation) {
      displayed.push(result.id);
      console.log('display:', result.title);
    }
  }
  function listener(id) { tasks.push(onSearch(id)); }
  bus.on('search', listener);
  try {
    bus.emit('search', 1);
    bus.emit('search', 2);
    // Attach rejection handling before releasing either lookup.
    const completion = Promise.all(tasks);
    api.release(2);
    await tasks[1];
    api.release(1);
    await completion;
    assert.deepEqual(displayed, [2]);
    assert.equal(api.active, 0);
    console.log('stale-result check passed');
  } finally {
    bus.off('search', listener);
    assert.equal(bus.listenerCount('search'), 0);
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
