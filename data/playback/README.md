# 12月12日　再生の順序と、再生する証言の範囲

通常の入口では、当初から初期場面の後に雨へ移る証言が6件あった。9時3分に変わったのは、雨を指定して開いた場合の順序である。9時52分には、両場面を添える証言が6件から17件に広がった。

## 開発時のコードと検査

時刻は2026年12月12日、日本時間の Git コミッター日時。IDは原版のもの。下記は各時点の `tests/testimony-playback.test.mjs` から抜粋した。長いIDは [versions.csv](versions.csv) に収める。

### 08:40:16　670b536

この版は9時3分の変更の直前にあたる。作成者日時は12月10日17時31分27秒。親版からの変更は注記の表示などで、下の検査は親版から引き継いだ。この時刻に検査を作成したとはいえない。

同じ証言を雨指定で開けば雨から始まると定めた（64–66行）。

```js
  const rain = start('heiwa_wo_inoru42', undefined, undefined, { scene: 'rain' });
  await rain.ready;
  assert.deepEqual(rain.events, ['begin', 'rain']);
```

通常の入口では初期場面から始まり（171–173行）、再現60秒に雨へ移ると定めた（180–181行）。

```js
  const playback = start('heiwa_wo_inoru42');
  await playback.ready;
  assert.deepEqual(playback.events, ['begin', 'cloud']);
```

```js
  clock.setT(60); await settle();
  assert.deepEqual(playback.events, ['begin', 'cloud', 'rain']);
```

### 09:03:35　92d11f3

[既存記録43](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/blob/v1.0.0/history/43-92d11f3.md)。雨指定で雨から始める旧検査を外し、両場面がある場合の再生順を統一した。実装の二つの一覧の共通部分を求め、**件数の期待値6は固定し、どの6件かは実装から得た**（71–73行）。

```js
  const dualIds = [...RAIN_TESTIMONY_IDS].filter(id => CLOUD_TESTIMONY_IDS.has(id));
  assert.equal(dualIds.length, 6, 'exercise every currently documented dual cue');
  for (const id of dualIds) {
```

別の検査は30件を列挙し、雨の設定がないことを求めていた（187–194行）。この30件は、同じファイルにあるすべての否定条件の総数ではない。

### 09:52:55　cd65f24

[既存記録45](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/blob/v1.0.0/history/45-cd65f24.md)。直前の09:51:42の版（66a7804）は証言欄の表示等を変更したが、ここで比べる再生検査は変えていない。9時52分の検査は当初の6件と追加の11件を検査側に列挙し、結合した `dualCues`（34–47行）と実装の集合を照合した（86–88行）。

```js
  const actualDual = [...RAIN_TESTIMONY_IDS].filter(id => CLOUD_TESTIMONY_IDS.has(id));
  assert.deepEqual(actualDual.sort(), [...dualCues].sort());
  for (const id of dualCues) {
```

検査の期待値を実装の一覧と別に書いたことは、本文の読解を独立の判定者が再現したことを意味しない。

## 執筆時の再検査

各版で当時の再生検査ファイルを再実行した。さらに、9時52分版の17件を三つの版に共通に与えた。原版の `public/data/geojson` は3版とも同じ Git ツリーだった。実行環境は Node.js 24.22.2、Vite 8.0.8。以下は開発時に記録された合格件数とは区別する。

| 版 | 当該ファイルの合格数 | 通常、後の17件のうち初期場面→雨 | 雨指定、当初の6件のうち初期場面→雨 | 旧30件のうち雨を選ぶ件数 |
|---|---:|---:|---:|---:|
| 08:40 | 18/18 | 6/17 | 0/6 | 0 |
| 09:03 | 20/20 | 6/17 | 6/6 | 0 |
| 09:52 | 21/21 | 17/17 | 6/6 | 18 |

8時40分の雨指定の6件は全件が雨から始まった。追加の18件中、11件は両場面、7件は雨のみを選ぶ。9時52分の実装に9時3分の検査をかけると、再生順の検査では識別子ごとの反復に入る前に件数の比較で失敗した（`17 !== 6`）。旧検査は件数の変化を検出できたが、旧版が選ばなかった11件に両場面を添えるべきかは再生順の検査だけでは問えなかった。

## 集計の手順と範囲

- [transitions.csv](transitions.csv) は3版×17件×2入口の102条件。orig6 は当初の6件、plus11 は後の11件。normal は通常、rain は雨指定。9時52分版の検査用の開始処理を各版で使い、準備完了時と再現時計を60秒まで進めた後の呼出列を start、end とした。begin は開始、cloud は初期場面、rain は雨を指す。画像の比較や利用者の行動記録は含まない。後の11件への雨指定も比較用に入力したが、旧版でそのリンクが存在したとは想定せず、表の雨指定の分母は当初の6件に限った。
- [old30.csv](old30.csv) は9時3分の検査が雨なしとした30件。各列の1はその版が雨を選んだことを示す。9時52分の該当18件を[雨の一覧](../rain/README.md)の追加分と照合できる。
- 追補のルートで `python3 verify.py` を実行すると集計済みの記録と識別子の対応を検算できる。再生処理の実行と試験の追試には、同梱していない原版が必要となる。証言本文や対話原文は含まない。識別子を手掛かりに公開資料へ戻れる。
