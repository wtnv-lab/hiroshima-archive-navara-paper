// node tools/dust-figure.mjs > dust.svg
import { dustWeight } from './render-check.mjs';

// 同じ濃さが続く部分を行ごとにまとめ、白地に 32 段階の濃淡で描く。
function section(revision, c, left) {
  const w = 240, h = 120;
  const paths = Array(32).fill('');
  for (let row = 0; row < h; row++) {
    const z = 1 - (row + 0.5) / h;
    let start = 0, level = 0;
    for (let col = 0; col <= w; col++) {
      const next = col === w ? 0 : Math.round(31 * dustWeight(revision, (col + 0.5) / w, z));
      if (next === level) continue;
      if (level) paths[level] += `M${start} ${row}h${col - start}v1H${start}Z`;
      level = next;
      start = col;
    }
  }
  const bands = paths.map((d, level) => {
    const gray = Math.round(255 * (1 - level / 31));
    return d ? `<path fill="rgb(${gray},${gray},${gray})" d="${d}"/>` : '';
  });
  return `<g transform="translate(${left} 75)">
    <text x="240" y="-26" font-size="23">${revision}　断面の中心 ${Math.round(c * 100)}%</text>
    <g transform="scale(2)" shape-rendering="crispEdges">${bands.join('\n')}</g>
    <rect width="480" height="240" fill="none" stroke="#555"/>
    <path d="M${c * 480} 0v240" stroke="white" stroke-width="4"/>
    <path d="M${c * 480} 0v240" stroke="black" stroke-width="2" stroke-dasharray="7 5"/>
    <circle cx="312" cy="72" r="6" stroke="white" stroke-width="3" fill="none"/>
    <circle cx="312" cy="72" r="8" stroke="black" stroke-width="2" fill="none"/>
    <text x="0" y="270" text-anchor="start">外縁　0</text>
    <text x="480" y="270" text-anchor="end">1　爆心側</text>
    <text x="-18" y="8">1</text><text x="-18" y="240">0</text>
  </g>`;
}

console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="420" viewBox="0 0 1160 420"
    font-family="sans-serif" font-size="19" text-anchor="middle" fill="#151515">
  <title>粉塵の断面に掛ける重み</title>
  <desc>横は外縁からの相対距離、縦は相対高度。右の版で中心が外側に移り、爆心側ほど裾が低くなる。</desc>
  <rect width="1160" height="420" fill="white"/>
  <text transform="translate(34 195) rotate(-90)">相対高度</text>
  ${section('55b8bfa', 0.50, 88)}
  ${section('222fa47', 0.30, 640)}
  <text x="580" y="395">白で重み 0、黒で 1。破線は断面の中心。丸印は外縁から 65%、相対高度 0.70 の比較点。</text>
</svg>`);
