'use strict';
// A deterministic, manually controlled local API for tests. No network or timers.
// Tests release pending requests in any desired order and inspect active/peak.
function controlledLookup() {
  const pending = new Map();
  let active = 0, peak = 0;
  const started = [];
  function lookup(id, { signal } = {}) {
    if (signal?.aborted) return Promise.reject(new Error('aborted'));
    if (pending.has(id)) return Promise.reject(new Error('duplicate pending test id'));
    started.push(id);
    active++; peak = Math.max(peak, active);
    return new Promise((resolve, reject) => {
      function finish(error) {
        pending.delete(id);
        active--;
        signal?.removeEventListener('abort', abort);
        if (error) reject(error);
        else if (id < 0) reject(new Error('invalid id'));
        else resolve({ id, title: `Book ${id}` });
      }
      function abort() { finish(new Error('aborted')); }
      pending.set(id, finish);
      signal?.addEventListener('abort', abort, { once: true });
    });
  }
  return {
    lookup, started,
    get active() { return active; },
    get peak() { return peak; },
    get pendingIds() { return [...pending.keys()]; },
    release(id) {
      const finish = pending.get(id);
      if (!finish) throw new Error(`No pending lookup: ${id}`);
      finish();
    }
  };
}
module.exports = { controlledLookup };
