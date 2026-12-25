# 30　見出しから本文の下地へ濃さを変える

原版 `9db6fbe`　｜　2026-12-05 13:07:10 JST　｜　論文 4.4　｜　抜粋

スクロールに応じて濃さの切り替え位置を変える段階。文字を読む領域と背景を見せる領域をどう分けるかを試した。

## アプリ側の変更箇所

`src/style.css`

追加後 60–63行

```diff
+    rgba(254, 254, 254, .47) calc(0px - var(--testimony-intro-scroll, 0px)),
+    rgba(254, 254, 254, .56) calc(var(--intro-end) * .62 - var(--testimony-intro-scroll, 0px)),
+    rgba(254, 254, 254, .97) calc(var(--intro-end) - var(--testimony-intro-scroll, 0px)) calc(100% - var(--bottom-fade)),
+    rgba(254, 254, 254, .68) 100%);
```

原版の第1親との差分から、論点に関わる行を抜粋した。行番号は各時点のファイルに対応する。
