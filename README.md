# 「ヒロシマ・アーカイブ」on Navara　制作と再検査の記録

**ある証言を手掛かりに選んだ場面のうち、どこまでをその人の経験として示せるだろうか。**

論文「生成AIとの共同開発による被爆証言の三次元可視化―史資料と証言に照らす二重の往復モデル―」の公開資料。実装を改める内側の往復と、史資料・証言に照らして基準を改める外側の往復を、制作者の採否と見直す条件の記録でつなぐ。

[**スキルの指示文**](skills/review-archive-scenes/SKILL.md)　・　[**判断記録の様式**](skills/review-archive-scenes/assets/decision.md)　・　[原版47件の対応表](history/README.md)　・　[ヒロシマ・アーカイブを開く](https://hiroshima.archiving.jp/app/)

## 他の共同制作で使う

公開資料 v1.1.0 に、論文の表1と表8に沿った **review-archive-scenes v0.2.0** を収録した。執筆時に作成した試作である。対応する環境では [review-archive-scenes](skills/review-archive-scenes) をフォルダごと読み込む。指示文と記録様式は、人が読み、表に直接書き込む形でも使える。

> $review-archive-scenes を使い、この資料の本文から選んだ場面と、実際に表示する場面を照合してください。背景に共通して加えた表現が及ぶ資料を探し、その表現を語り手の言葉に帰せるか、何が起きたらどの版と比較し直すかを記録してください。

| 設計知 | 確かめること | 開発記録と検算資料 |
|---|---|---|
| 1　問いとしての予備知識 | 伝播速度への疑問が、輪の半径の決め方にどうつながったか | [半球と粉塵の前縁](history/33-b6d6c39.md)（4.1節） |
| 2　決まる量と決まらない量の区別 | 広域の推定図だけで各地点の雨を決められるか | [地点ごとの降雨記録](history/24-d906a2d.md)（4.1節） |
| 3　変える量と保つ量を定めた比較 | 輪郭を滑らかにしても対流が続くか。発光を変えても破片の軌道は同じか | [雲の運動](history/16-dd7a005.md)・[輪郭](history/17-09b95ad.md)・[破片の運動](data/motion/README.md)（4.2節、表4） |
| 4　描画のプログラムによる点検 | 再生の順序と対象をどう検査するか。共通設定がどの証言に及ぶか | [3版の再生](data/playback/README.md)・[雨の記述と表示](data/rain/README.md)・[板片の投影](data/fragment/README.md)（4.3節、表5〜7） |
| 5　採否と見直す条件の引き受け | 補足を残すか、外すか。どんな場合に比較を再開するか | [尾の復活](history/29-62ff8e5.md)・[光跡の撤回](history/32-69ea772.md)・[記録様式](skills/review-archive-scenes/assets/decision.md)（4.4節、表8） |

## 表7を検算する

[公開資料 v1.1.0 をダウンロード](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/archive/refs/tags/v1.1.0.zip)して展開し、最上位のフォルダで次を実行する。Python 3.10以上の標準ライブラリを使う。

```sh
python3 verify.py
python3 skills/review-archive-scenes/scripts/trace.py data/rain/rain-by-id.csv --flag text_group --equals B --compare black_label_III
```

2番目のコマンドは、保存版Ⅲで雨を添える24件について、本文に「黒い雨」と記すものと時刻欄に「黒い雨」が出るものを識別子で突き合わせる。両集合は各18件で、共通14件、本文のみ4件、時刻欄のみ4件、どちらにも該当しないもの2件。時刻欄だけの4件すべてが色に触れていないわけではない。[本文の分類](data/rain/README.md)のEに該当する2件を区別する。

```sh
python3 skills/review-archive-scenes/scripts/trace.py data/rain/rain-by-id.csv --flag black_label_III --group text_group
python3 skills/review-archive-scenes/scripts/trace.py data/fragment/projection-by-id.csv --flag in_frame_10s --group cue
python3 tests/test_trace.py
```

[別々に作った表を照合する方法](skills/review-archive-scenes/references/checks.md)では、未照合・保留と、対象外や行そのものがない場合を分ける。検算は記録済みの判定と計算結果の照合である。再生処理、位置の再計算、表示の分岐を再実行するには開発時の原版とその依存モジュールが必要になる。表からは発話の解釈や読者の理解を検証できない。

## 初版の記録をたどる

以下の表および各開発記録の節・図表番号は初版に従う。初版の図7は現稿の図10、表2は表5の後二版、表3は表6に対応する。初版の図5は現稿では省いた。[変更記録のCSV](data/commits.csv)

| 論文 | 確かめる問い | 原版の変更を読む順序 |
|---|---|---|
| 3.2・A.2 | 同じ「60 m」で描画が変わるのはなぜか | [分割数の目安](history/03-abf8db2.md) → [刻み幅の上限](history/04-8e7c7ec.md) |
| 4.1 | 雲頭を滑らかにしても巻き返しは残るか | [変更前](history/15-64f0b19.md) → [運動の変更](history/16-dd7a005.md) → [輪郭の調整](history/17-09b95ad.md) |
| 4.2 | 粉塵のどちら側に縁が必要か | [左右に同じ形](history/19-55b8bfa.md) → [爆心側の裾を低くする](history/20-222fa47.md) |
| 4.3 | 煙は一斉に戻り始めるか | [巻き上げ](history/08-d12a0f9.md) → [火元ごとの変化](history/09-27bb223.md) → [距離による遅れ](history/10-ecf2baf.md) |
| 4.4・5.1 | 雨粒が読めるか。そこで雨が降ったか | [両縁の補助色](history/12-c40b068.md) → [片側だけに残す](history/14-074706f.md) → [地点ごとの記録を優先](history/24-d906a2d.md) |
| 5.2・表2 | 再生順を調べたとき、検査から漏れたのは何か | [実装が選ぶ6件](history/43-92d11f3.md) → [別に列挙した17件と照合](history/45-cd65f24.md) |
| 5.4 | 飛ぶ板片に光を添える根拠はどこまであるか | [火の尾を外す](history/27-2d98981.md) → [資料を追加](history/28-c3f0770.md) → [尾を戻す](history/29-62ff8e5.md) → [板面の発光](history/46-df49c0e.md) |
| 6.1 | 表現を取り下げた理由はどこまで追えるか | [光跡](history/31-980f940.md)と[撤回](history/32-69ea772.md) ／ [航空写真の切り替え](history/40-740a328.md)と[撤回](history/41-7310c55.md) |

![粉塵の断面。左は中央を高くした試作、右は外縁寄りを高くし爆心側に裾を引く試作。](docs/dust.svg)

初版の図3下段に対応する、粉塵の濃さに掛ける重みの比較。巻き上がりの時刻を揃えたとき、右の図では丸印の位置が断面の外に出る。[計算条件と作図方法](docs/render-check.md)

## 同じ135件で、どの場面が選ばれたか

| 保存版 | 初期場面のみ | 初期場面と雨 | 雨のみ | どちらもなし |
|---|---:|---:|---:|---:|
| [Ⅰ　12月5日](history/23-323e3ca.md) | 0 | 83 | 6 | 46 |
| [Ⅱ　12月8日](history/37-aea23ec.md) | 74 | 6 | 0 | 55 |
| [Ⅲ　12月15日](history/47-78d758a.md) | 73 | 17 | 7 | 38 |

現稿の表6（初版の表3）に対応する。ⅡからⅢへ移るときに雨を加えた18件のうち、11件は初期場面に雨が続き、7件は雨のみになった。したがって、Ⅲで両場面が選ばれるのは、Ⅱから続く6件に11件を足した17件となる。数えているのはアプリの選択である。

## 初版からの集計を検算する

Node.js 22以上を使う。追加パッケージのインストールは不要。ダウンロード後はオフラインで実行できる。

```sh
git clone --branch v1.1.0 https://github.com/wtnv-lab/hiroshima-archive-navara-paper.git
cd hiroshima-archive-navara-paper
npm test
npm run report
```

| 対象 | 個別の実行方法 | 公開資料から確かめられること |
|---|---|---|
| [表2・表3、補足資料C.1](docs/scene-counts.md) | `node tools/scene-counts.mjs` | 旧検査の30件の内訳、各版の選択数、版をまたぐ件数の整合 |
| [4.1・4.2、補足資料A](docs/render-check.md) | `node tools/render-check.mjs` | 雲頭の下降数と原版での集計の照合、粉塵の断面、屈折の重み |
| [5.4、補足資料C.2](docs/fragment-projection.md) | `node tools/fragment-projection.mjs` | 板片の中心が画角に入る90件と、中央の帯の外にも入る66件の再集計 |

公開検査は描画式の一部と集計表を対象にする。原版でのテスト実行、証言ごとの選択や位置の再計算、端末での描画時間の測定は含まない。画角に入った板片に読者が気づいたか、誰の経験として受け取ったかは調べていない。

## 原版と公開版の関係

- 保存版Ⅲまでの開発履歴から、初版の論文に対応する47件を選んだ。39件には原版の差分から抜き出した55か所のコードを載せた。残りは保存版、変更前の比較版、実装や資料の要約である。公開にあたり記述を編集した。説明には論文執筆時の考察を含む。
- 本文・註の英数字7桁は原版のコミットID。初版以降に追加した比較版は[再生記録](data/playback/README.md)にも収めている。[対応表](history/README.md)で探すか、例として `git log --oneline --grep=92d11f3` を使う。公開用には記録ごとに新しいコミットを作った。Gitの日時は公開資料の作成日時で、各記録の日時は原版の日本時間である。
- 原版の履歴を手元に持つ場合だけ、`node tools/check-source.mjs <原版のディレクトリ>` で、原版の日時、保存版Ⅲとの関係、抜粋の行番号・内容・追加と削除の別を照合できる。
- スキルの検算用に、公開資料を指す識別子と判定結果を一部収録した。識別子から資料に戻れるため、匿名化された統計ではない。証言本文、登録点の座標、対話原文、写真・地図データ、Navara本体、本番配信の設定は含まない。アプリの動作は[公開サイト](https://hiroshima.archiving.jp/app/)で体験できる。公開サイトには論文の対象期間後の変更も含まれうる。

## この資料を参照するとき

「ヒロシマ・アーカイブ」on Navara　制作と再検査の記録、[v1.1.0](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.1.0)（スキル v0.2.0）。初版は [v1.0.0](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/tree/v1.0.0)。個別の変更を参照するときは原版の短縮IDと公開記録の番号を併記する。
