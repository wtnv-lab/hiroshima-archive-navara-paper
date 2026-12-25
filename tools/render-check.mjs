// 付録の描画式を、地図や GPU を使わず検算する。原版の対応は docs/render-check.md。
import { pathToFileURL } from 'node:url';

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// 55b8bfa → 222fa47。巻上げ時間を揃えた断面の重み。x は外縁から内側へ増す。
const crests = new Map([['55b8bfa', 0.50], ['222fa47', 0.30]]);
export function dustWeight(revision, x, z) {
  const c = crests.get(revision);
  if (c === undefined) throw new RangeError('粉塵の比較対象外の版');
  const height = revision === '55b8bfa' ? 1 : 1 - 0.65 * smoothstep(c, 1, x);
  const a = (x - c) / (x < c ? c : 1 - c);
  const b = (z / height - 0.48) / 0.52;
  return 1 - smoothstep(0.30, 1, a * a + b * b);
}

// 78d758a、ground-look.ts の domeOffset のうち edge のみ。
// 距離比 d が 1 以上では視線が半球の内部を通らない。
export function rimWeight(d) {
  if (d >= 1) return 0;
  const incidence = Math.sqrt(1 - d * d);
  return smoothstep(0, 0.13, incidence) * (1 - smoothstep(0.20, 0.43, incidence));
}

export function halfMaximumSamples() {
  const samples = Array.from({ length: 1001 }, (_, i) => i / 1000);
  const threshold = Math.max(...samples.map(rimWeight)) / 2;
  return samples.filter(d => rimWeight(d) >= threshold);
}

// 64f0b19 と dd7a005 の後半用の運動式。09b95ad でも後者の運動式が続く。
// 2時点の差で相殺される高度の定数を除き、90～119.1秒で定数となる項を整理。
function lobe(t, i, enhanced) {
  const growth = smoothstep(60, 120, t);
  const rise = 59 * (60 - 2.5 * (1 - Math.exp(-60 / 2.5)))
    + 59 * 180 * (1 - Math.exp(-(t - 60) / 180));
  const radius = 230 + 0.24 * rise + 200 * growth;
  const aspect = 1 - 0.28 - 0.06 * growth;
  const ring = Math.floor(i / 8);
  const azimuth = (i % 8) * Math.PI / 4 + ring * 0.31 + 0.07 * Math.sin(i * 1.7);
  const stagger = enhanced ? (i % 4) * Math.PI / 2 : 0;
  const orbit = ring * Math.PI * 2 / 3 + stagger + 0.4 + 0.12 * Math.sin(azimuth * 3);
  const age = t - 2;
  const phase = enhanced
    ? 0.09 * age + 0.015 * age / (1 + age / 70)
    : 0.105 * age / (1 + age / 70);
  const angle = orbit - phase;
  const distance = radius * (0.60 + 0.25 * Math.cos(angle));
  // 原版で膨らみの中心を Float32Array に書き出す段階に合わせて丸める。
  const horizontal = Math.hypot(
    Math.fround(distance * Math.cos(azimuth)),
    Math.fround(distance * Math.sin(azimuth)),
  );
  const vertical = Math.fround(radius * (0.08 + 0.70 * Math.sin(angle)));
  return { relativeRadius: horizontal / radius, height: rise + vertical * aspect };
}

export function descentCount(revision, t) {
  if (!['64f0b19', 'dd7a005', '09b95ad'].includes(revision)) {
    throw new RangeError('雲頭の比較対象外の版');
  }
  if (!Number.isInteger(t) || t < 90 || t > 119) throw new RangeError('対象時点は90～119秒の整数');
  const enhanced = revision !== '64f0b19';
  let count = 0;
  for (let i = 0; i < 24; i++) {
    const before = lobe(t, i, enhanced);
    if (before.relativeRadius < 0.75) continue;
    if (lobe(t + 0.1, i, enhanced).height < before.height - 0.5) count++;
  }
  return count;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [rev, c] of crests) {
    console.log(`粉塵 ${rev}　中心 ${c.toFixed(2)}　x=0.65、z=0.70 の重み ${dustWeight(rev, 0.65, 0.70).toFixed(4)}`);
  }
  const band = halfMaximumSamples();
  console.log(`衝撃波 78d758a　最大値の半分以上となる標本 ${band[0].toFixed(3)}～${band.at(-1).toFixed(3)}（${band.length}点）`);
  for (const rev of ['64f0b19', 'dd7a005', '09b95ad']) {
    const values = Array.from({ length: 30 }, (_, i) => descentCount(rev, i + 90));
    console.log(`雲頭 ${rev}　90～119秒の下降数　${values.join(' ')}`);
  }
}
