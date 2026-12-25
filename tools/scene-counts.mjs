// 表ごとの集計値だけを読み取る。表同士を個人単位で結び付けるキーは持たない。
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const files = {
  playback: 'playback-counts.json',
  scenes: 'scene-totals.json',
  returns: 'rain-returns.json',
  review: 'review-totals.json',
};

export function readCounts() {
  return Object.fromEntries(Object.entries(files).map(([key, name]) =>
    [key, JSON.parse(readFileSync(new URL('../data/' + name, import.meta.url), 'utf8'))]));
}

export function summarize({ playback, scenes, returns, review }) {
  const labels = ['initial', 'both', 'rain', 'neither'];
  const sum = items => items.reduce((a, b) => a + b, 0);
  const cross = scenes.IItoIII;
  const byRow = Object.fromEntries(labels.map(i => [i, sum(Object.values(cross[i]))]));
  const byColumn = Object.fromEntries(labels.map(j => [j, sum(labels.map(i => cross[i][j]))]));
  const table3 = { I: scenes.I, II: byRow, III: byColumn };
  const total = Object.fromEntries(Object.entries(table3).map(([v, s]) =>
    [v, s.initial + s.both + s.rain + s.neither]));
  const { before, after } = playback;
  const table2 = {
    oldNegative: before.withoutRain + before.both + before.rain,
    rainBefore: before.both + before.rain,
    rainAfter: after.both + after.rain,
    bothAfter: after.both, onlyRainAfter: after.rain, stillDry: after.withoutRain,
    allBothBefore: before.allBoth, allBothAfter: after.allBoth,
  };
  const samePairAgain = returns.both + returns.rain;
  const comparison = {
    bothIII: table3.III.both,
    rainAdded: cross.initial.both + cross.initial.rain + cross.neither.both + cross.neither.rain,
    samePairAgain, restoredBoth: returns.both, restoredRainOnly: returns.rain,
  };
  const analysis = {
    ...review,
    common: review.addedSame + review.changed + review.sameBoth,
    actualIII: table3.III.both + table3.III.rain,
  };
  return { total, table2, table3, comparison, review: analysis };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = summarize(readCounts());
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const { table2: t, table3: s, comparison: c, review: r } = result;
    console.log('表2　改修前の検査で「雨なし」と指定した %d 件のうち', t.oldNegative);
    console.log('雨を選んだのは改修前 %d 件、改修後 %d 件（初期場面と雨 %d 件、雨のみ %d 件）。', t.rainBefore, t.rainAfter, t.bothAfter, t.onlyRainAfter);
    console.log('両場面の対象は全体で %d 件から %d 件に変わった。\n', t.allBothBefore, t.allBothAfter);
    console.log('表3　場面の組合せ\n版\t初期のみ\t両方\t雨のみ\tどちらもなし\t合計');
    for (const [version, v] of Object.entries(s)) console.log([version, v.initial, v.both, v.rain, v.neither, result.total[version]].join('\t'));
    console.log('\nⅢの両場面 %d 件、Ⅱから雨を加えたもの %d 件、うちⅠと組合せまで同じもの %d 件。', c.bothIII, c.rainAdded, c.samePairAgain);
    console.log('ⅡとⅢに共通する判定 %d 件のうち、分類は同じで雨を追加 %d 件、分類だけ変更 %d 件、双方不変 %d 件。', r.common, r.addedSame, r.changed, r.sameBoth);
    console.log('Ⅱの分類にⅢの条件を適用すると %d 件。Ⅲで実際に雨を選んだのは %d 件。', r.ruleIIIonII, r.actualIII);
  }
}
