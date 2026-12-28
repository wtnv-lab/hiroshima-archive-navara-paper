import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { eligible, histograms, region, settings, summarize } from '../tools/fragment-projection.mjs';

const data = JSON.parse(readFileSync(new URL('../data/fragment-projection.json', import.meta.url), 'utf8'));

test('C.2 収録件数、初期場面の選択、投影後の視点数を別々に照合する', () => {
  assert.equal(data.revision, '78d758a');
  assert.deepEqual(data.settings, settings);
  assert.deepEqual(data.selection, { light: 80, cloud: 10, other: 45 });
  assert.deepEqual(summarize(data), {
    texts: 135, selected: 90, inFrame: 90, onSides: 66, onlyInBand: 24,
  });
});

test('発生半径の上限、発生・消滅の瞬間、発光値ゼロは含めない', () => {
  assert.equal(eligible(1399.9, 1, 2, 0.1), true);
  assert.equal(eligible(1400, 1, 2, 0.1), false);
  assert.equal(eligible(500, 0, 2, 0.1), false);
  assert.equal(eligible(500, 2, 2, 0.1), false);
  assert.equal(eligible(500, 1, 2, 0), false);
});

test('帯の両端は帯内。画角の端は含め、奥行きや上下が外れた点は除く', () => {
  assert.equal(region(null, 0, 0), 0);
  for (const sign of [-1, 1]) {
    assert.equal(region(sign * 350 / 800, 0, 0), 1);
    assert.equal(region(sign * 351 / 800, 0, 0), 2);
    assert.equal(region(sign, sign, sign), 2);
    assert.equal(region(1.01 * sign, 0, 0), 0);
    assert.equal(region(sign, 1.01 * sign, 0), 0);
    assert.equal(region(sign, 0, 1.01 * sign), 0);
  }
});

test('人工例で一視点を一件とする階級別の集計を確かめる', () => {
  const binned = histograms([[0, 0], [1, 1], [999, 999], [1000, 1000], [14999, 1999], [15000, 2000]]);
  assert.deepEqual(binned.frame, { zero: 1, oneTo14999: 4, atLeast15000: 1 });
  assert.deepEqual(binned.sides, { zero: 1, oneTo999: 2, from1000To1999: 2, atLeast2000: 1 });
  assert.throws(() => histograms([[1, 2]]), RangeError);
  assert.throws(() => summarize({ ...data, sides: binned.sides }), RangeError);
});
