import test from 'node:test';
import assert from 'node:assert/strict';
import {cantorLevels, cantorMetrics} from '../src/geometry/cantor.mjs';

test('middle-third endpoints remain and the open middle is absent', () => {
  const row = cantorLevels(1)[1];
  assert.equal(row[0].left, 0); assert.equal(row[0].right, 1 / 3);
  assert.ok(Math.abs(row[1].left - 2 / 3) < 1e-15); assert.equal(row[1].right, 1);
  assert.ok(!row.some(x => x.left <= 0.5 && x.right >= 0.5));
});

test('all finite levels have the expected lengths and addresses', () => {
  for (const ratio of [1 / 3, 1 / 4, 1 / 2]) for (const [n, level] of cantorLevels(6, ratio).entries()) {
    assert.equal(level.length, 2 ** n);
    assert.ok(Math.abs(level.reduce((s, p) => s + p.right - p.left, 0) - (2 * ratio) ** n) < 1e-12);
    assert.ok(level.every(p => p.address.length === n));
    for (let i = 1; i < level.length; i++) assert.ok(level[i - 1].right <= level[i].left + 1e-14);
  }
});

test('same binary ancestry can have different limit dimension', () => {
  const a = cantorMetrics(5, 1 / 3), b = cantorMetrics(5, 1 / 4);
  assert.equal(a.count, b.count); assert.equal(b.limitDimension, 0.5);
  assert.ok(Math.abs(a.limitDimension - 0.6309297535714574) < 1e-14);
  assert.equal(cantorMetrics(6, 1 / 2).retainedLength, 1);
});
