# 「ヒロシマ・アーカイブ」on Navara　制作と再検査の記録

[スキルを使ってみる](skills/review-archive-scenes/README.md) · [English guide](skills/review-archive-scenes/README.en.md) · [開発の記録をたどる](history/README.md)

**手記に「大雨」とあるとき、そこに「黒い雨」を描いてよいのでしょうか。**

広島の縮景園に避難した[宮井カスミさんの手記](https://hiroshima.archiving.jp/app/testimonies/ja/heiwa_wo_inoru21.html)には、大雨の中で人々が静かに座っていた様子が記されています。雨の色には触れていません。一方、[茶木原実人さんの絵とその解説](https://www.pcf.city.hiroshima.jp/BPW/english/15.html)は、同じ縮景園での黒い雨を伝えています。

[「ヒロシマ・アーカイブ」on Navara](https://hiroshima.archiving.jp/app/) では、三次元の地図上で被爆者の証言を読めます。[2026年12月15日の保存版](history/47-78d758a.md)で、私たちは宮井さんの手記に雨の場面を添え、時刻欄に「黒い雨」と表示しました。

この手記を読んだ人が、いつか誰かにこの場面を語るとき、**「黒い雨」は誰の言葉として伝わるでしょうか。**

当時の光景を思い浮かべる手掛かりを届けたい。語り手が残した言葉と、私たちが補った表現の違いも伝えたい。そのために、証言と画面をAIと一緒に見比べ、何をどんな理由で添えたかを記録する[スキルセット](skills/review-archive-scenes/README.md)を作りました。

[![広島市街の上に再現したきのこ雲と、証言を開くための人物の印が並ぶ三次元地図](docs/navara-overview.png)](https://hiroshima.archiving.jp/app/)

炸裂後29秒の再現。地図上の印を選ぶと証言が開きます。地理院タイル「米軍航空写真」を加工して使用。

## 自分の制作で使う

[AIへの指示文](skills/review-archive-scenes/SKILL.md) · [記録用紙](skills/review-archive-scenes/assets/decision.md) · [資料を照合するプログラム](skills/review-archive-scenes/scripts/trace.py)

手記の一節と、それに添えた画面を用意します。次の三つの問いから始めてみてください。

1. **本文から画面へ**　その一節を読むと、画面のどの部分まで確かめられますか。
2. **画面から本文へ**　同じ色や音、言葉がほかの証言にも添えられていませんか。その人の記述と照らすとどうでしょうか。
3. **次の担当者へ**　何を残し、何を変えましたか。誰がどんな理由で決め、どんな場合に見直しますか。

資料の照合や試作の比較をAIと分担しても、どの表現を誰の証言に添えるかは制作者が決めます。[使い方のガイド](skills/review-archive-scenes/README.md)では、展示で流すサイレンの音を例に、AIへの頼み方と判断の残し方を紹介します。

## 雨の記述と時刻欄を照合する

雨の場面を添えた24件について、雨に触れた箇所を一件ずつ読み返しました。本文での[雨の記し方](data/rain/README.md)と、画面の時刻欄に「黒い雨」と出るかどうかを比べた結果です。

| 本文での記し方 | 「黒い雨」と出る | 出ない | 計 |
|---|---:|---:|---:|
| 降る雨の黒さを具体的に描写している | 1 | 1 | 2 |
| 上の2件を除き、降った雨を「黒い雨」と記している | **14** | 4 | **18** |
| 地面の雨水の黒さに触れている | 1 | 0 | 1 |
| 雨に濡れた衣服の黒さに触れている | 0 | 1 | 1 |
| 色に触れていない | 2 | 0 | 2 |
| 計 | **18** | 6 | 24 |

表の2行目に当たる証言と、時刻欄に「黒い雨」と出る証言は、ともに18件です。**件数は同じでも、重なるのは14件でした。**

時刻欄に「黒い雨」と出る18件から本文に戻ると、宮井さんの手記を含む2件は色に触れていません。たとえば、この2件には「黒い雨」という地域の現象名を残し、手記の本文には色の記述がないと添える方法があります。読者が実際にどう受け取るかは、まだ調べていません。

<details>
<summary>公開データで件数を確かめる（Python 3.10以降）</summary>

[固定版 v1.1.0（ZIP）](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/archive/refs/tags/v1.1.0.zip)を展開し、`verify.py` があるフォルダで実行します。追加のライブラリは不要です。

```sh
python3 verify.py
python3 skills/review-archive-scenes/scripts/trace.py data/rain/rain-by-id.csv --flag text_group --equals B --compare black_label_III
python3 tests/test_trace.py
```

2番目のコマンドは、表の2行目（分類B）と時刻欄の表示条件を、証言ごとのIDで照合します。出力の `counts` が件数、`ids` が該当する証言のIDです。IDから個々の資料に戻れるので、結果を共有する際はご注意ください。

[雨を添えた24件](data/rain/rain-by-id.csv) · [後から雨を加えた18件](data/rain/rain-added-18.csv)

</details>

## 開発の過程をたどる

### 三つの保存版を比べる

同じ135件の証言について、どの場面を再生するかを見直しました。閃光からきのこ雲が成長するまでを、ここでは「初期場面」と呼びます。

| 保存版 | 初期場面のみ | 初期場面と雨 | 雨のみ | どちらもなし |
|---|---:|---:|---:|---:|
| [Ⅰ　12月5日](history/23-323e3ca.md) | 0 | 83 | 6 | 46 |
| [Ⅱ　12月8日](history/37-aea23ec.md) | 74 | 6 | 0 | 55 |
| [Ⅲ　12月15日](history/47-78d758a.md) | 73 | 17 | 7 | 38 |

保存版Ⅱでは、地図の登録地点を離れ、避難先で雨に遭った人の証言が再生対象から漏れていました。保存版Ⅲで雨を加えた18件のうち、11件では初期場面の後に雨が続き、7件では雨だけを再生します。

[再生順の検査で見落としたこと](data/playback/README.md) · [場面の組み合わせと集計方法](docs/scene-counts.md)

### 描画の試作を比べる

| 制作中の問い | 比較に使った記録 |
|---|---|
| 衝撃波の速さが違って見えたとき、何を測ったか | [衝撃波と粉塵の位置](history/33-b6d6c39.md) · [描画式](docs/render-check.md) |
| 広域の推定図で各地点の雨を決められるか | [地点ごとの降雨記録](history/24-d906a2d.md) |
| 雲の輪郭を整えても対流は続くか | [雲の運動](history/16-dd7a005.md) · [輪郭](history/17-09b95ad.md) |
| 飛ぶ板片は誰の証言の画面に入るか | [初期場面90件の記録](data/fragment/projection-by-id.csv) · [画角の計算](docs/fragment-projection.md) · [板片の位置](data/fragment/README.md) · [軌道](data/motion/README.md) |
| どの表現を残し、何を取り下げたか | [火の尾を戻す](history/29-62ff8e5.md) · [光跡を取り下げる](history/32-69ea772.md) |

![粉塵の断面。左は中央を高くした試作、右は外縁寄りを高くし爆心側に裾を引く試作。](docs/dust.svg)

粉塵の断面を比べた図です。濃さの中心を、左の試作では中央に、右では外縁の近くに置きました。[計算条件と作図方法](docs/render-check.md)を公開しています。

<details>
<summary>描画式と集計結果を確かめる（Node.js 22以降）</summary>

`package.json` があるフォルダで実行します。追加パッケージは不要です。

```sh
npm test
npm run report
```

</details>

## 版と履歴

- データの固定版は [v1.1.0](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.1.0)、スキル本体は v0.2.0 です。公開にあたって説明と履歴を再構成しました。保存時のCSVとスキル本体は同一で、GitのコミットIDは変わっています。
- 開発時の原版から47件の変更を選び、うち39件から計55か所のコードを抜粋しました。[開発記録の一覧](history/README.md)で原版の短縮IDと公開版のコミットを対応づけています。原版を手元にお持ちの方は `node tools/check-source.mjs <原版のディレクトリ>` で日時と差分を照合できます。
- 証言の全文、登録地点の座標、非公開の対話、Navara本体、配信設定は収録していません。再生処理や投影を最初から実行するには原版が必要です。現在の公開サイトと保存版では、表示や動作が異なる場合があります。
