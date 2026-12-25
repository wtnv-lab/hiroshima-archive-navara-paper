// 補足資料 C.2。画角に投影した後の判定と集計だけを扱う。
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const settings = Object.freeze({
  widthPx: 1600,
  heightPx: 1080,
  verticalFovDegrees: 50,
  elapsedSeconds: 10,
  groundHeightM: 37,
  sourceRadiusM: 1400,
  bandWidthPx: 700,
});

// age は各片の発生からの経過秒。表示の開始と終了の瞬間は含めない。
export function eligible(radiusM, age, lifetime, glow) {
  return [radiusM, age, lifetime, glow].every(Number.isFinite)
    && radiusM >= 0 && radiusM < settings.sourceRadiusM
    && 0 < age && age < lifetime && glow > 0;
}

// 透視除算後の正規化値。左右・上下の画面端は ±1。奥行きも同じ範囲に限る。
// 0 は画角外、1 は中央の帯内、2 は画角内で帯の左または右。
export function region(horizontal, vertical, depth) {
  if (!Number.isFinite(horizontal) || !Number.isFinite(vertical) || !Number.isFinite(depth)
      || Math.abs(horizontal) > 1 || Math.abs(vertical) > 1 || Math.abs(depth) > 1) {
    return 0;
  }
  return Math.abs(horizontal) * settings.widthPx > settings.bandWidthPx ? 2 : 1;
}

function integer(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('非負の整数で集計してください。');
  return n;
}

// 1視点につき [画角内の中心数, そのうち中央帯の外の中心数] を一度だけ渡す。
// 戻り値は二つの度数分布。入力順、視点ごとの値、二つの分布の対応は残さない。
export function histograms(pairs) {
  const frame = { zero: 0, oneTo14999: 0, atLeast15000: 0 };
  const sides = { zero: 0, oneTo999: 0, from1000To1999: 0, atLeast2000: 0 };
  for (const [n, m] of pairs) {
    if (integer(m) > integer(n)) throw new RangeError('帯の外の中心数が画角内の中心数を超えています。');
    if (n === 0) frame.zero++;
    else if (n < 15000) frame.oneTo14999++;
    else frame.atLeast15000++;

    if (m === 0) sides.zero++;
    else if (m < 1000) sides.oneTo999++;
    else if (m < 2000) sides.from1000To1999++;
    else sides.atLeast2000++;
  }
  return { frame, sides };
}

export function summarize({ selection, frame, sides }) {
  const selected = integer(selection.light) + integer(selection.cloud);
  const inFrame = integer(frame.oneTo14999) + integer(frame.atLeast15000);
  const onSides = integer(sides.oneTo999) + integer(sides.from1000To1999) + integer(sides.atLeast2000);
  if (integer(frame.zero) + inFrame !== selected || integer(sides.zero) + onSides !== selected
      || onSides > inFrame) {
    throw new RangeError('初期場面の採用件数と二つの度数分布が整合しません。');
  }
  return {
    texts: selected + integer(selection.other),
    selected, inFrame, onSides,
    onlyInBand: inFrame - onSides,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = new URL('../data/fragment-projection.json', import.meta.url);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const { texts, selected, inFrame, onSides, onlyInBand } = summarize(data);
  console.log('対象のテキスト証言 %d 件', texts);
  console.log('初期場面を採用 %d 件（光 %d 件、雲 %d 件）', selected, data.selection.light, data.selection.cloud);
  console.log('板片の中心が画角内に入る視点 %d 件', inFrame);
  console.log('うち中央の帯の外にも入る視点 %d 件、帯の中だけに入る視点 %d 件', onSides, onlyInBand);
}
