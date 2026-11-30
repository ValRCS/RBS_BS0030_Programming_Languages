'use strict';
const { EventEmitter } = require('node:events');
const assert = require('node:assert/strict');

// Predict each trace before running. These are separate demonstrations,
// not an A7 implementation. No network or external dependencies.
const bus = new EventEmitter();
const seen = [];
const first = value => seen.push('first:' + value);
const second = value => seen.push('second:' + value);
bus.on('demo', first);
bus.on('demo', second);
bus.emit('demo', 7);
bus.off('demo', first);
bus.emit('demo', 8);
bus.off('demo', second);
assert.deepEqual(seen, ['first:7', 'second:7', 'second:8']);
assert.equal(bus.listenerCount('demo'), 0);
console.log('listeners:', seen.join(', '));

const order = ['A'];
queueMicrotask(() => order.push('M'));
setTimeout(() => {
  order.push('T');
  assert.deepEqual(order, ['A', 'B', 'M', 'T']);
  console.log('schedule:', order.join(', '));
}, 0);
order.push('B');

// A callback executes later; catch within its own execution boundary.
setTimeout(() => {
  try {
    throw new Error('demonstration');
  } catch (error) {
    console.log('handled callback error:', error.message);
  }
}, 0);
