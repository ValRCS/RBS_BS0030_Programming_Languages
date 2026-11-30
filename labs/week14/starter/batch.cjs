'use strict';
const { lookup: localLookup } = require('../fixtures/lookup.cjs');
// Copy to work/batch.cjs. Implement this contract; do not modify public tests.
// Return input-ordered {status:'fulfilled',value} / {status:'rejected',reason}.
// At most limit active lookups. Accept an injected lookup for deterministic tests.
// Abort variant: reject on abort after started operations settle.
// Freshness variant: omit the abort test ONLY if demonstrating freshness separately.
async function batch(ids, limit = 2, { lookup = localLookup, signal } = {}) {
  // TODO validate limit, schedule at most limit lookups, retain each outcome.
  // TODO if choosing cancellation, observe signal and await started work.
  throw new Error('TODO: implement batch');
}
module.exports = { batch };
