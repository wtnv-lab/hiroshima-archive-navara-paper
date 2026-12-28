# 「ヒロシマ・アーカイブ」on Navara　制作と再検査の記録

**証言に添える光景を点検する**　[日本語ガイド](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/blob/main/skills/review-archive-scenes/README.md) · [English guide](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/blob/main/skills/review-archive-scenes/README.en.md) · [スキル本体](skills/review-archive-scenes/SKILL.md) · [記録様式](skills/review-archive-scenes/assets/decision.md)

同じ三次元の光景をいくつもの証言に重ねたとき、どこまでが語り手の経験で、どこからが制作者の補足だろうか。[ヒロシマ・アーカイブ](https://hiroshima.archiving.jp/app/)の制作で、表示の条件をどう決め、どの資料に戻って確かめたかを、[47件の開発記録](history/README.md)と検算用のデータ・コードからたどれます。

[![広島市街の上に再現したきのこ雲と、証言を開くための人物の印が並ぶ三次元地図](docs/navara-overview.png)](https://hiroshima.archiving.jp/app/)

「ヒロシマ・アーカイブ」on Navara。保存版Ⅲ、炸裂後29秒の再現。地理院タイル「米軍航空写真」を加工して使用。

## 自分の制作で使う

[review-archive-scenes](skills/review-archive-scenes) は、証言や手記に映像、音、地図、説明を添える際の点検に使うスキルセットです。指示文を対話型AIに渡して使えます。人が記録様式に書き込むだけでも始められます。

> 本文のどの一節からこの場面を選びましたか。画面から逆にたどると、同じ表現はほかのどの証言にも重なりますか。本文が裏づけること、制作者が補ったこと、まだ確かめられないことを分けてください。

| 問い | 記録と確かめ方 |
|---|---|
| 衝撃波の速さが違って見えたとき、何を測ったか | [半球と粉塵の前縁](history/33-b6d6c39.md) · [描画式](docs/render-check.md) |
| 広域の推定図で各地点の雨を決められるか | [地点ごとの降雨記録](history/24-d906a2d.md) |
| 輪郭を整えても雲の対流は続くか | [雲の運動](history/16-dd7a005.md) · [輪郭](history/17-09b95ad.md) |
| 再生順の検査はどの証言を対象にしたか | [3版の再生結果](data/playback/README.md) · [場面の組合せ](docs/scene-counts.md) |
| 共通の設定でどの証言に何が重なるか | [雨の記述と表示](data/rain/README.md) · [板片の投影](data/fragment/README.md) · [破片の軌道](data/motion/README.md) |
| 表現を残すか、外すか。いつ見直すか | [火の尾を戻す](history/29-62ff8e5.md) · [光跡を取り下げる](history/32-69ea772.md) · [判断を記録する](skills/review-archive-scenes/assets/decision.md) |

## 雨の記述と時刻欄を照合する

[固定版 v1.1.0（ZIP）](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/archive/refs/tags/v1.1.0.zip)を展開し、最上位のフォルダで実行します。Python 3.10 以降の標準ライブラリだけで動作します。

```sh
python3 verify.py
python3 skills/review-archive-scenes/scripts/trace.py data/rain/rain-by-id.csv --flag text_group --equals B --compare black_label_III
python3 tests/test_trace.py
```

保存版Ⅲで雨を添えた24件のうち、本文の[分類B](data/rain/README.md)に該当するものと、時刻欄に「黒い雨」を出すものはそれぞれ18件です。IDで照合すると、共通14件、本文側だけ4件、表示側だけ4件、どちらにも該当しないもの2件です。表示側だけの4件のうち、色に触れていないものは2件です。

- [雨を添えた24件](data/rain/rain-by-id.csv) · [後から雨を加えた18件](data/rain/rain-added-18.csv)
- [初期場面90件の投影記録](data/fragment/projection-by-id.csv) · [投影条件](docs/fragment-projection.md)

識別子から元の資料に戻れます。照合で分かるのは記録された判定の違いです。表示を読者がどう受け止めたかは、この集計からは分かりません。

## 三つの保存版を比べる

同じ135件について、アプリが選んだ場面を比較できます。

| 保存版 | 初期場面のみ | 初期場面と雨 | 雨のみ | どちらもなし |
|---|---:|---:|---:|---:|
| [Ⅰ　12月5日](history/23-323e3ca.md) | 0 | 83 | 6 | 46 |
| [Ⅱ　12月8日](history/37-aea23ec.md) | 74 | 6 | 0 | 55 |
| [Ⅲ　12月15日](history/47-78d758a.md) | 73 | 17 | 7 | 38 |

ⅡからⅢで雨を加えた18件のうち、11件では初期場面の後に雨が続き、7件では雨だけが選ばれます。Ⅱから続く6件に11件を加え、両場面が選ばれるのは17件です。

## 描画と集計を確かめる

![粉塵の断面。左は中央を高くした試作、右は外縁寄りを高くし爆心側に裾を引く試作。](docs/dust.svg)

粉塵の濃さに掛ける重みを比較しています。[計算条件と作図方法](docs/render-check.md)を参照してください。以下は Node.js 22 以降で実行でき、追加パッケージのインストールは不要です。

```sh
npm test
npm run report
```

## 版と履歴

- データとスキルの固定版は [v1.1.0](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.1.0) です。スキル本体は v0.2.0 です。現在の公開版は説明と履歴を再構成しており、保存時のCSVとスキル本体は同一です。GitのコミットIDは再構成前と異なります。
- 開発時の原版から47件を選び、39件に計55か所のコードを抜粋しました。[開発記録の一覧](history/README.md)で原版の短縮IDと公開版のコミットを対応づけています。原版を手元に持つ場合は `node tools/check-source.mjs <原版のディレクトリ>` で日時と差分を照合できます。
- 証言の全文、登録地点の座標、非公開の対話、Navara本体、配信設定は収録していません。再生処理や投影を最初から再実行するには原版が必要です。公開サイトには保存版以降の変更が含まれる場合があります。
