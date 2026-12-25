# 03　異なる描画方針と同日の実装を比べる

原版 `abf8db2`　｜　2026-07-08 01:19:22 JST　｜　論文 3.2・A.2　｜　抜粋

同じ版に二つの指示書があり、炸裂時に抽象表現へ移る案と写実を続ける案が併存する。実装は火球を描く。雲では60 mを分割数の目安にするが、分割数には上限がある。

## アプリ側の変更箇所

`src-enhanced/layers/mushroom-cloud.ts`

追加後 383–384行

```diff
+    float stepScale = uDetMode > 0.5 ? min(uStepScale, 60.0) : uStepScale;
+    float stepN = clamp(pathLen / stepScale, 24.0, 88.0);
```

原版の第1親との差分から、論点に関わる行を抜粋した。行番号は各時点のファイルに対応する。
