# 開発記録と論文の対応

この一覧と各記録では、初版の節・図表番号を保存した。[現稿と各記録の対応](../README.md)を参照。論文の註にある英数字7桁を「原版」で探す。表の「記録」を開くと変更内容を読める。「公開版」はこの資料を収録した新しいコミットへのリンク。日付は原版のコミット日時（2026年、日本時間）。

記録の順番は保存版Ⅲの祖先を Git のトポロジカル順に並べ、古い側から採番した。行の前後にある別の変更は省略している。原版の日時、公開版の完全なID、節、ファイル名は [対応表のCSV](../data/commits.csv) に収録した。

| 番号 | 日付 | 原版 | 論文 | 区分 | 記録 | 公開版 |
|---:|---|---|---|---|---|---|
| 01 | 02-14 | `4e6efcd` | 3.2 | 記述 | [2月の地図試作を起点にする](01-4e6efcd.md) | [8f1241d6](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/8f1241d6efff021de4aece199a78b04487974b49) |
| 02 | 07-06 | `c18fb9b` | 3.2 | 記述 | [7月初めの地図試作を確認する](02-c18fb9b.md) | [8d6fed3c](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/8d6fed3c1b2d5e0933b825d39d50b172f3bf9115) |
| 03 | 07-08 | `abf8db2` | 3.2・A.2 | 抜粋 | [異なる描画方針と同日の実装を比べる](03-abf8db2.md) | [2977f41a](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/2977f41a7107f4c853aafffb009ba947c5a6e30c) |
| 04 | 07-08 | `8e7c7ec` | A.2 | 抜粋 | [雲をたどる基本の刻み幅に上限を置く](04-8e7c7ec.md) | [39448882](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/3944888281cda272d9d729f7b87501a4841930b7) |
| 05 | 08-26 | `1a780ea` | 3.1・5.1 | 抜粋 | [地点を降雨域の区分に対応させる](05-1a780ea.md) | [879c21d9](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/879c21d98a635f40ad5c503c149bc0a7bce8f8d0) |
| 06 | 09-17 | `e386711` | 3.1・A.1 | 抜粋 | [証言の登録点に向けて構図を決める](06-e386711.md) | [a2c99b5f](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/a2c99b5f1cc4428bc917834a0cacd052a5aa7efc) |
| 07 | 09-18 | `b22f4fe` | 4.4・B | 抜粋 | [煙の陰影を粗い格子で計算する](07-b22f4fe.md) | [e499a301](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/e499a301abab99002b6baa9e0275bbe82493a387) |
| 08 | 09-20 | `d12a0f9` | 4.3・A.3 | 抜粋 | [煙の上昇と内向きの移動を組み合わせる](08-d12a0f9.md) | [452d3680](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/452d3680c8d8456ff953d5cd4de85374dc2a9717) |
| 09 | 09-20 | `27bb223` | 4.3・A.3 | 抜粋 | [煙の流れを弱める時期を火元ごとに変える](09-27bb223.md) | [4eedcfc7](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/4eedcfc703eb6743d4c7badca6784dd783bfd11c) |
| 10 | 09-20 | `ecf2baf` | 4.3・A.3 | 抜粋 | [逆流を始める時刻を距離でずらす](10-ecf2baf.md) | [b29630d8](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/b29630d812fc48a8f4836284c782a7a49d95fd55) |
| 11 | 09-21 | `31da69e` | 4.3・A.3 | 抜粋 | [粉塵が高くなるまでの時間を表す](11-31da69e.md) | [67b9f7cf](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/67b9f7cfcab9024bddb96ce549cfb3e7c4e66974) |
| 12 | 09-21 | `c40b068` | 4.4・図4 | 抜粋 | [雨筋の両縁に補助色を置く](12-c40b068.md) | [6b2a4158](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/6b2a41584d8de290f7f977aca505ed747b688826) |
| 13 | 09-22 | `d9dd39c` | 4.1・5.3 | 抜粋 | [雲頭の凹凸を時刻に応じて変える](13-d9dd39c.md) | [20da9fc4](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/20da9fc40cf2d5b459f41ce294e24dac39d33a4c) |
| 14 | 09-23 | `074706f` | 4.4・図4 | 抜粋 | [雨滴の下端近くにだけ補助色を残す](14-074706f.md) | [24c00fd9](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/24c00fd9a268e4640270e845f62fca71654252ba) |
| 15 | 09-24 | `64f0b19` | 4.1・A.2 | 比較版 | [巻き返し変更前の雲頭を測る](15-64f0b19.md) | [9aad631d](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/9aad631d331b3cce462c10cbfe8c34a77c279ce1) |
| 16 | 09-25 | `dd7a005` | 4.1・A.2 | 抜粋 | [雲頭の膨らみの位相をずらす](16-dd7a005.md) | [7b6a77d8](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/7b6a77d8719a6af3699d8bbc645c72059b846566) |
| 17 | 09-25 | `09b95ad` | 4.1・A.2 | 抜粋 | [雲頭の輪郭を滑らかにする](17-09b95ad.md) | [d016f7cb](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/d016f7cb8ce6ba3757189392dd2660c7c0dca13f) |
| 18 | 10-05 | `87907ae` | A.1・註2 | 記述 | [地図操作時の奥行きの取得を見直す](18-87907ae.md) | [22dea9e8](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/22dea9e81fa69c1fcecdf41ba0e908f82fcc5ebd) |
| 19 | 10-10 | `55b8bfa` | 4.2・図3 | 抜粋 | [粉塵の前縁を丸く盛り上げる](19-55b8bfa.md) | [698cc56f](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/698cc56f8d6132b7f1e97023d3ecb86554fa39c5) |
| 20 | 10-10 | `222fa47` | 4.2・図3 | 抜粋 | [粉塵の爆心側の裾を低くする](20-222fa47.md) | [8f00a037](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/8f00a037e56ab100d8bbbaa9c356510d1c96016f) |
| 21 | 10-11 | `4f810b9` | 4.4・B | 抜粋 | [雲の密度と色で座標変換を共有する](21-4f810b9.md) | [cdad7c2f](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/cdad7c2f0d7ae9fd57c93ce3220e497fcae5b096) |
| 22 | 12-03 | `b7d9550` | A.3・註2 | 抜粋 | [煙と破片の計算にWebAssemblyを使う](22-b7d9550.md) | [78f36830](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/78f368307dd660f4d4b523eef18747cdde99193a) |
| 23 | 12-05 | `323e3ca` | 5.1・5.3・表3 | 保存版 | [保存版Ⅰ　初期場面に雨を続ける](23-323e3ca.md) | [99e6c659](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/99e6c659af86eada033b5e304a9895081cb61758) |
| 24 | 12-05 | `d906a2d` | 5.1・図5 | 抜粋 | [広域の推定に地点ごとの記録を反映する](24-d906a2d.md) | [c5a19d20](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/c5a19d203b65971e2816f360240b33cf7e532044) |
| 25 | 12-05 | `87f6170` | 4.4 | 抜粋 | [証言欄の下地を一律に透かす](25-87f6170.md) | [657eb006](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/657eb0060512e43c7c9c0aee732e7cafa498bb89) |
| 26 | 12-05 | `da00011` | 5.1・註2 | 抜粋 | [雨の場面の下部注記を外す](26-da00011.md) | [8ba28b96](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/8ba28b96ecac7dd1707e103f273055b84f79bd14) |
| 27 | 12-05 | `2d98981` | 1.1・5.4 | 抜粋 | [飛ぶ破片から火の尾を外す](27-2d98981.md) | [9660daa4](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/9660daa43ab2cd272be48d9087a1923fa2a7f119) |
| 28 | 12-05 | `c3f0770` | 5.4 | 記述 | [熱の痕跡に関する文献を加える](28-c3f0770.md) | [650b8907](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/650b89075de5795ae7fdf22717d527512135b52d) |
| 29 | 12-05 | `62ff8e5` | 4.4・5.4 | 抜粋 | [破片の赤みと短い尾を戻す](29-62ff8e5.md) | [003b0b0a](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/003b0b0aeb97dfa291314cd649191cc08b815031) |
| 30 | 12-05 | `9db6fbe` | 4.4 | 抜粋 | [見出しから本文の下地へ濃さを変える](30-9db6fbe.md) | [55b28e11](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/55b28e1121563a72e77e330f5ff2dcaa875e417b) |
| 31 | 12-05 | `980f940` | 6.1 | 抜粋 | [飛行と落下を二本の光跡で示す](31-980f940.md) | [2afb7d9c](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/2afb7d9c1b7329d4bf918201db1589543bdeba15) |
| 32 | 12-05 | `69ea772` | 6.1 | 抜粋 | [光跡を取り下げる](32-69ea772.md) | [aceb5a20](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/aceb5a2026ecd9cd48d33904ce549d4e70b04ea8) |
| 33 | 12-06 | `b6d6c39` | 4.2・5.4・A.3 | 抜粋 | [衝撃波のゆがみを半球の縁に寄せる](33-b6d6c39.md) | [ccc5fd06](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/ccc5fd06ad545838de76e19e18516398711b96cc) |
| 34 | 12-06 | `7b4ab42` | 4.4・B | 抜粋 | [端末に応じて画質を選べるようにする](34-7b4ab42.md) | [abbdee80](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/abbdee80f371530d14324515584bf0a935465963) |
| 35 | 12-06 | `baddf99` | 4.4・B | 抜粋 | [雨雲の画像を走査線ごとに計算する](35-baddf99.md) | [4f0bbbcb](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/4f0bbbcb02a49becce006c21798f3d9994143f06) |
| 36 | 12-07 | `a00f811` | 5.4 | 抜粋 | [破片の芯と尾を明るくする](36-a00f811.md) | [4fa3be24](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/4fa3be242fc20e1e37a0e2e1b7fdc6b449a7272f) |
| 37 | 12-08 | `aea23ec` | 5.3・表3 | 保存版 | [保存版Ⅱ　登録点付近の雨に限る](37-aea23ec.md) | [8b8dfc45](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/8b8dfc45ca74650ca4d95ad4d3809ef562bf4928) |
| 38 | 12-11 | `cfdd598` | 4.4・B | 抜粋 | [遠方の地形の細かさを調整する](38-cfdd598.md) | [35360383](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/35360383bb45bbd3980b35246e766c932eafac89) |
| 39 | 12-11 | `49b3183` | 4.4・B | 抜粋 | [雲と地表の影の解像度を別々に選ぶ](39-49b3183.md) | [84692a17](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/84692a17698a0b3aba4421ad750004a14d04f889) |
| 40 | 12-11 | `740a328` | 6.1 | 抜粋 | [閃光に合わせて航空写真を切り替える](40-740a328.md) | [9a55663d](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/9a55663d35f09eec4db277c3547815d43819d2ba) |
| 41 | 12-11 | `7310c55` | 6.1 | 抜粋 | [航空写真の切り替えを元に戻す](41-7310c55.md) | [22a94c83](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/22a94c834c83dae5b2708d69111f7ef4d9603b3e) |
| 42 | 12-11 | `e859d33` | 4.4・6.1 | 抜粋 | [背景の準備を待たずに本文を開く](42-e859d33.md) | [1708ea34](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/1708ea341f4e50247949a711764be27e9cfbf3a8) |
| 43 | 12-12 | `92d11f3` | 5.2・表2 | 抜粋 | [両場面を選んだ6件の再生順を検査する](43-92d11f3.md) | [daeb7c5d](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/daeb7c5dd5407762a7b6bdcc1f2a5ad904af72fb) |
| 44 | 12-12 | `66a7804` | 4.4 | 抜粋 | [証言欄の濃淡を窓に固定する](44-66a7804.md) | [3902d0b5](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/3902d0b585db3f79b1e5f0a6c5e7968be0cb9fbd) |
| 45 | 12-12 | `cd65f24` | 5.2・表2 | 抜粋 | [本文から選んだ対象と実装の選択を照合する](45-cd65f24.md) | [54ae8a5b](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/54ae8a5bd93dd38b4cf47a740141bb64ee8188fd) |
| 46 | 12-12 | `df49c0e` | 5.4・B・C.2 | 抜粋 | [板片の表面の発光と尾を分けて調整する](46-df49c0e.md) | [c352134e](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/c352134e4af2898596d6aa437a16173428c5d309) |
| 47 | 12-15 | `78d758a` | 5.3・5.4・表3・C | 保存版 | [保存版Ⅲ　移動後の雨も場面に加える](47-78d758a.md) | [940eeb49](https://github.com/wtnv-lab/hiroshima-archive-navara-paper/commit/940eeb4998f1278eebcda27b44a5339224517b99) |

[資料の使い方](../README.md)
