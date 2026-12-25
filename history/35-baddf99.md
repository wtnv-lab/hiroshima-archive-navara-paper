# 35　雨雲の画像を走査線ごとに計算する

原版 `baddf99`　｜　2026-12-06 17:47:06 JST　｜　論文 4.4・B　｜　抜粋

多角形の内側を走査線ごとにまとめて塗り、輪郭との距離を求める範囲を絞った。抜粋は行ごとに再利用するノイズの準備部分。

## アプリ側の変更箇所

`src/rain/cloud-mask.ts`

追加後 156–157行

```diff
+    const broadNoise = noiseRows(east, 4700, 17), cellNoise = noiseRows(east, 1700, 31);
+    const detailNoise = noiseRows(east, 650, 59), baseNoise = noiseRows(east, 2900, 83);
```

原版の第1親との差分から、論点に関わる行を抜粋した。行番号は各時点のファイルに対応する。
