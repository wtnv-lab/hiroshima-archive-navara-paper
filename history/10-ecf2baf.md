# 10　逆流を始める時刻を距離でずらす

原版 `ecf2baf`　｜　2026-09-20 23:08:04 JST　｜　論文 4.3・A.3　｜　抜粋

近い地点と遠い地点で遅れを変えた。煙が戻り始める時刻と、向きが変わる間に煙が残るかは別々に確認する。

## アプリ側の変更箇所

`src/detonation/afterwind.ts`

追加後 11–12行

```diff
+const RETURN_DELAY_NEAR = 1.2;
+const RETURN_DELAY_EDGE = 2.8;
```

追加後 67–69行

```diff
+export function smokeReturnDelay(radius: number): number {
+  const radial = Math.max(0, Math.min(1, radius / BLAST_VISIBLE_RADIUS_M));
+  return RETURN_DELAY_NEAR + (RETURN_DELAY_EDGE - RETURN_DELAY_NEAR) * radial;
```

原版の第1親との差分から、論点に関わる行を抜粋した。行番号は各時点のファイルに対応する。
