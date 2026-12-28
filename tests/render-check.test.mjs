import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { descentCount, dustWeight, halfMaximumSamples, rimWeight } from '../tools/render-check.mjs';

test('粉塵の断面は旧版で左右対称、新版で中心が外に移り、内側が低くなる', () => {
  for (const rev of ['55b8bfa', '222fa47']) {
    assert.equal(dustWeight(rev, 0, 0.48), 0);
    assert.equal(dustWeight(rev, 1, 0.48), 0);
  }
  for (let i = 0; i <= 100; i++) {
    const z = i / 100;
    assert.ok(Math.abs(dustWeight('55b8bfa', 0.15, z) - dustWeight('55b8bfa', 0.85, z)) < 1e-12);
  }
  // 新版の 0.15 と 0.65 は、中心からそれぞれの端までの中間点。
  assert.equal(dustWeight('222fa47', 0.15, 0.48), 1);
  assert.equal(dustWeight('222fa47', 0.65, 0.48 * 0.675), 1);
  assert.equal(dustWeight('55b8bfa', 0.65, 0.70), 1);
  assert.equal(dustWeight('222fa47', 0.65, 0.70), 0);
  // 外縁から15%、高さ48%なら旧版は a²=0.49、新版は a²=0.25。
  const t = (0.49 - 0.30) / 0.70;
  assert.ok(Math.abs(dustWeight('55b8bfa', 0.15, 0.48) - (1 - 3 * t ** 2 + 2 * t ** 3)) < 1e-12);
});

test('衝撃波の縁に掛ける重みが最大値の半分以上になる48点を照合する', () => {
  assert.equal(rimWeight(0), 0);
  assert.equal(rimWeight(1), 0);
  assert.equal(rimWeight(0.985), 1);
  assert.deepEqual(halfMaximumSamples(), Array.from({ length: 48 }, (_, i) => (950 + i) / 1000));
  // smoothstep の中点から、連続値での境界も独立に求める。
  const lower = Math.sqrt(1 - ((0.20 + 0.43) / 2) ** 2);
  const upper = Math.sqrt(1 - (0.13 / 2) ** 2);
  assert.equal(Math.ceil(1000 * lower), 950);
  assert.equal(Math.floor(1000 * upper), 997);
  for (const d of [lower, upper]) assert.ok(Math.abs(rimWeight(d) - 0.5) < 1e-12);
});

test('雲頭の下降数を原版3版の集計と各時点で照合する', () => {
  const csv = readFileSync(new URL('../data/cloud-descent.csv', import.meta.url), 'utf8');
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  assert.equal(header, 'second,64f0b19,dd7a005,09b95ad');
  assert.equal(rows.length, 30);
  const changes = [];
  rows.forEach((row, i) => {
    const [t, before, enhanced, smoothed] = row.split(',').map(Number);
    assert.equal(t, 90 + i);
    assert.equal(before, 0);
    assert.equal(enhanced, smoothed);
    assert.equal(descentCount('64f0b19', t), before);
    assert.equal(descentCount('dd7a005', t), enhanced);
    assert.equal(descentCount('09b95ad', t), smoothed);
    changes.push(enhanced);
  });
  assert.equal(Math.min(...changes), 4);
  assert.equal(Math.max(...changes), 8);
});
