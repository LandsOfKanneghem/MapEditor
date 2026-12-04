const { test } = require('node:test');
const assert = require('node:assert/strict');
const { bounds } = require('../terrainBrush.js');

const cells = (x, y, size) => {
  const b = bounds(x, y, size, 12, 12), result = [];
  for (let yy = b.y; yy < b.y + b.height; yy++) {
    for (let xx = b.x; xx < b.x + b.width; xx++) result.push([xx, yy]);
  }
  return result;
};

test('1× paints the cursor tile; 2× anchors at top left; 3× anchors at center', () => {
  assert.deepEqual(cells(5, 6, 1), [[5, 6]]);
  assert.deepEqual(cells(5, 6, 2), [[5, 6], [6, 6], [5, 7], [6, 7]]);
  assert.deepEqual(cells(5, 6, 3), [
    [4, 5], [5, 5], [6, 5], [4, 6], [5, 6], [6, 6], [4, 7], [5, 7], [6, 7]
  ]);
});

test('map edges clip the footprint without shifting its anchor', () => {
  assert.deepEqual(cells(11, 11, 2), [[11, 11]]);
  assert.deepEqual(cells(11, 5, 2), [[11, 5], [11, 6]]);
  assert.deepEqual(cells(5, 11, 2), [[5, 11], [6, 11]]);
  assert.deepEqual(cells(0, 0, 3), [[0, 0], [1, 0], [0, 1], [1, 1]]);
  assert.deepEqual(cells(11, 11, 3), [[10, 10], [11, 10], [10, 11], [11, 11]]);
  assert.deepEqual(cells(0, 11, 3), [[0, 10], [1, 10], [0, 11], [1, 11]]);
  assert.deepEqual(cells(11, 0, 3), [[10, 0], [11, 0], [10, 1], [11, 1]]);
});
