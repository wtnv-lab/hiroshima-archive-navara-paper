// 非公開の版別出力がある場合だけ使用。識別子は結合時のみメモリに持ち、書き出さない。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readCounts } from './scene-counts.mjs';

const version = { I: '323e3ca', II: 'aea23ec', III: '78d758a', before: '92d11f3', after: 'cd65f24' };
const categories = new Map([
  ['at-marker', 'at'], ['after-moving', 'moved'], ['uncertain-location', 'unknown'],
  ['traces-only', 'trace'], ['uncertain', 'held'], ['other-person', 'other'],
  ['other-place', 'other'], ['other-time', 'other'], ['not-described', 'other'],
  [undefined, '-'], [null, '-'],
]);

function check(ok) {
  if (!ok) throw new Error('対象版、入力の形式、行の対応を確認してください');
}

function mapResults(records) {
  check(Array.isArray(records) && records.length === 135);
  const index = new Map();
  for (const { id, cloud, rain, kind } of records) {
    check(typeof id === 'string' && id.length && !index.has(id));
    check(typeof cloud === 'boolean' && Number.isSafeInteger(rain) && rain >= 0 && categories.has(kind));
    const scene = cloud ? (rain > 0 ? 'B' : 'I') : (rain > 0 ? 'R' : 'N');
    index.set(id, { scene, kind: categories.get(kind) });
  }
  return index;
}

// 読み取るのは固定版の検査に直接書かれたリスト。検査ファイルは実行しない。
function readList(text, pattern) {
  const block = pattern.exec(text)?.[1];
  check(block && /^(\s*'[a-z0-9_]+'\s*,?)+\s*$/.test(block));
  const values = [...block.matchAll(/'([a-z0-9_]+)'/g)].map(m => m[1]);
  check(new Set(values).size === values.length);
  return values;
}

export function buildCounts(dir) {
  const load = (key, filename) => readFileSync(join(dir, version[key], filename), 'utf8');
  const results = Object.fromEntries(Object.keys(version).map(key =>
    [key, mapResults(JSON.parse(load(key, 'decisions.json')))]));
  const old = load('before', 'tests/testimony-playback.test.mjs');
  const next = load('after', 'tests/testimony-playback.test.mjs');
  const listed = readList(old, /assert\.deepEqual\(\[\.\.\.RAIN_TESTIMONY_IDS\]\.sort\(\), \[([^\]]+)\]\.sort\(\)\);/);
  const omitted = readList(old.slice(old.indexOf('assert.deepEqual([...RAIN_TESTIMONY_IDS].sort(), [')),
    /for \(const id of \[([^\]]+)\]\) \{\s*assert\.equal\(testimonyPlan\(propsById\(id\)\)\.rain, null, id\);/);
  const at = readList(next, /const atMarkerRain = \[([^\]]+)\];/);
  const dual = readList(next, /const elsewhereDual = \[([^\]]+)\];/);
  const only = readList(next, /const elsewhereRainOnly = \[([^\]]+)\];/);
  const keys = [...results.I.keys()];
  for (const list of [[...listed, ...omitted], [...at, ...dual, ...only]]) {
    check(new Set(list).size === list.length && list.every(key => results.I.has(key)));
  }
  for (const key of keys) {
    for (const index of Object.values(results)) check(index.has(key));
  }
  const scene = (v, k) => results[v].get(k).scene;
  const rain = (v, k) => ['B', 'R'].includes(scene(v, k));
  const count = (items, f) => items.filter(f).length;
  const both = (v, items) => count(items, k => scene(v, k) === 'B');
  const justRain = (v, items) => count(items, k => scene(v, k) === 'R');

  // 検査対象の一致は非公開の入力だけで確認する。出力は合計値に限る。
  for (const key of keys) {
    check(listed.includes(key) === rain('before', key));
    check(!omitted.includes(key) || !rain('before', key));
    check((at.includes(key) || dual.includes(key)) === (scene('after', key) === 'B'));
    check(only.includes(key) === (scene('after', key) === 'R'));
    check(rain('before', key) === rain('II', key) && rain('after', key) === rain('III', key));
    if (rain('after', key) && !rain('before', key)) check(omitted.includes(key));
  }

  function playbackCounts(v) {
    return {
      withoutRain: count(omitted, k => !rain(v, k)),
      both: both(v, omitted), rain: justRain(v, omitted), allBoth: both(v, keys),
    };
  }
  function sceneCounts(v, subset) {
    return {
      initial: count(subset, k => scene(v, k) === 'I'),
      both: both(v, subset), rain: justRain(v, subset),
      neither: count(subset, k => scene(v, k) === 'N'),
    };
  }
  const IItoIII = {};
  for (const [code, name] of Object.entries({ I: 'initial', B: 'both', R: 'rain', N: 'neither' })) {
    IItoIII[name] = sceneCounts('III', keys.filter(k => scene('II', k) === code));
  }
  const added = keys.filter(k => !rain('II', k) && rain('III', k));
  const same = added.filter(k => scene('I', k) === scene('III', k));
  const returns = {
    both: both('III', same), rain: justRain('III', same), different: added.length - same.length,
  };

  // 分類と雨の有無の変更を集計し、初期場面や個別の分類名との組合せを出力しない。
  const kind = (v, k) => results[v].get(k).kind;
  const common = keys.filter(k => kind('II', k) !== '-' && kind('III', k) !== '-');
  const review = {
    reviewedII: count(keys, k => kind('II', k) !== '-'),
    reviewedIII: count(keys, k => kind('III', k) !== '-'),
    addedSame: count(common, k => kind('II', k) === kind('III', k) && !rain('II', k) && rain('III', k)),
    changed: count(common, k => kind('II', k) !== kind('III', k) && !rain('II', k) && !rain('III', k)),
    sameBoth: count(common, k => kind('II', k) === kind('III', k) && rain('II', k) === rain('III', k)),
    ruleIIIonII: count(keys, k => ['at', 'moved', 'unknown'].includes(kind('II', k))),
  };
  check(common.length === review.addedSame + review.changed + review.sameBoth);
  return {
    playback: { before: playbackCounts('before'), after: playbackCounts('after') },
    scenes: { I: sceneCounts('I', keys), IItoIII },
    returns, review,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2] || process.argv.length > 4 || (process.argv[3] && process.argv[3] !== '--check')) {
    console.error('node tools/rebuild-scenes.mjs <版別の非公開入力ディレクトリ> [--check]');
    process.exitCode = 2;
  } else {
    try {
      const counts = buildCounts(process.argv[2]);
      if (process.argv[3] === '--check') {
        const { isDeepStrictEqual } = await import('node:util');
        check(isDeepStrictEqual(counts, readCounts()));
        console.log('非公開入力から再集計した結果と公開集計が一致しました。');
      } else {
        process.stdout.write(JSON.stringify(counts, null, 2) + '\n');
      }
    } catch {
      console.error('再集計または照合に失敗しました。入力と版を確認してください。');
      process.exitCode = 1;
    }
  }
}
