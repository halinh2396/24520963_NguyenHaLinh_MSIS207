import assert from 'node:assert/strict';
import { calculateWindow, memo, shallowEqual } from './performance.js';

// 1. shallowEqual checks
assert.equal(shallowEqual({ a: 1, b: 'x' }, { a: 1, b: 'x' }), true);
assert.equal(shallowEqual({ count: NaN }, { count: NaN }), true);
assert.equal(shallowEqual({ a: 1 }, { a: 2 }), false);
assert.equal(shallowEqual({ a: 1 }, { a: 1, b: 2 }), false);
assert.equal(shallowEqual(null, { a: 1 }), false);

// 2. memo checks
let renderCount = 0;
const Badge = memo(({ label, count }) => {
  renderCount++;
  return `${label}:${count}`;
});

assert.equal(Badge({ label: 'Items', count: 3 }), 'Items:3');
assert.equal(renderCount, 1);

// Same shallow props should return cached result without re-running component
assert.equal(Badge({ label: 'Items', count: 3 }), 'Items:3');
assert.equal(renderCount, 1);

// Changed prop should trigger a new render
assert.equal(Badge({ label: 'Items', count: 4 }), 'Items:4');
assert.equal(renderCount, 2);

// 3. calculateWindow checks
const topWindow = calculateWindow({
  scrollTop: 0,
  viewportHeight: 200,
  itemHeight: 40,
  totalCount: 100,
  buffer: 2,
});
assert.deepEqual(topWindow, {
  startIndex: 0,
  endIndex: 7,
  offsetY: 0,
  totalHeight: 4000,
});

const midWindow = calculateWindow({
  scrollTop: 400,
  viewportHeight: 200,
  itemHeight: 40,
  totalCount: 100,
  buffer: 2,
});
assert.deepEqual(midWindow, {
  startIndex: 8,
  endIndex: 17,
  offsetY: 320,
  totalHeight: 4000,
});

const emptyWindow = calculateWindow({
  scrollTop: 0,
  viewportHeight: 200,
  itemHeight: 40,
  totalCount: 0,
});
assert.deepEqual(emptyWindow, {
  startIndex: 0,
  endIndex: 0,
  offsetY: 0,
  totalHeight: 0,
});

console.log('All performance.js unit checks passed.');
