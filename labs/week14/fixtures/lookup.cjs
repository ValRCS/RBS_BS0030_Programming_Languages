'use strict';
// Local application fixture: deterministic outcomes, configurable delays.
function lookup(id, { signal, delayMs = 20 } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error('aborted'));
    const abort = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      reject(new Error('aborted'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      if (!Number.isSafeInteger(id) || id < 0) reject(new Error('invalid id'));
      else resolve({ id, title: `Book ${id}` });
    }, delayMs);
    signal?.addEventListener('abort', abort, { once: true });
  });
}
module.exports = { lookup };
