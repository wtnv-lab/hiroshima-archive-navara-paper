import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readCounts, summarize } from '../tools/scene-counts.mjs';

const counts = readCounts();
const { total, table2, table3, comparison, review } = summarize(counts);

test('四つの集計は数値のみ。個票の配列や単独・二件のセルを含めない', () => {
  function inspect(value) {
    if (Number.isInteger(value)) return assert.ok(value === 0 || value >= 3);
    assert.ok(value && typeof value === 'object' && !Array.isArray(value));
    for (const entry of Object.values(value)) inspect(entry);
  }
  inspect(counts);
});

test('旧検査が「雨なし」と指定した30件は、改修後も同じ分母で集計する', () => {
  assert.deepEqual(table2, {
    oldNegative: 30, rainBefore: 0, rainAfter: 18,
    bothAfter: 11, onlyRainAfter: 7, stillDry: 12, allBothBefore: 6, allBothAfter: 17,
  });
  assert.equal(table2.oldNegative, table2.rainAfter + table2.stillDry);
});

test('場面の組合せの総数は各版135件。ⅡとⅢは場面遷移の行和と列和から求める', () => {
  assert.deepEqual(total, { I: 135, II: 135, III: 135 });
  assert.deepEqual(table3, {
    I:   { initial: 0,  both: 83, rain: 6, neither: 46 },
    II:  { initial: 74, both: 6,  rain: 0, neither: 55 },
    III: { initial: 73, both: 17, rain: 7, neither: 38 },
  });
  const cells = Object.values(counts.scenes.IItoIII).flatMap(row => Object.values(row));
  assert.deepEqual(cells.filter(Boolean).sort((a, b) => a - b), [6, 7, 10, 11, 38, 63]);
});

test('Ⅲの両場面17件、Ⅱから雨を加えた18件、Ⅰと組合せが同じ15件を区別する', () => {
  assert.deepEqual(comparison, {
    bothIII: 17, rainAdded: 18, samePairAgain: 15, restoredBoth: 11, restoredRainOnly: 4,
  });
  assert.equal(comparison.samePairAgain + counts.returns.different, comparison.rainAdded);
});

test('旧検査と場面の組合せの対象数を比べる。個々の対応は非公開入力で別に確認する', () => {
  assert.equal(table2.allBothBefore, table3.II.both);
  assert.equal(table2.allBothAfter, table3.III.both);
  assert.equal(table2.rainAfter, comparison.rainAdded);
  assert.equal(table2.bothAfter, counts.scenes.IItoIII.initial.both);
  assert.equal(table2.onlyRainAfter, counts.scenes.IItoIII.neither.rain);
});

test('分類の比較では共通の45件を分母とし、仮に条件だけを変えた件数と実数を区別する', () => {
  assert.deepEqual(review, {
    reviewedII: 45, reviewedIII: 46, common: 45,
    addedSame: 18, changed: 3, sameBoth: 24, ruleIIIonII: 27, actualIII: 24,
  });
  assert.equal(review.ruleIIIonII - review.actualIII, review.changed);
});
