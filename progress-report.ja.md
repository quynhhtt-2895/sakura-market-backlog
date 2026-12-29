# スプリント1 進捗報告書

桜水産市場 業務支援システム ・ 報告先：市場側プロジェクトご担当者様 ・ [Bản tiếng Việt](./progress-report.md)

| | |
| --- | --- |
| Project上のイテレーション | **Sprint 1** |
| 想定期間 | 2027年1月4日～1月15日（数値は1月15日終了時点） |
| 全体状況 | **注意** |

> **本書の数値は演習（LAB-5）用のシミュレーションです。** 実際の作業実績ではなく、お客様からのご回答もまだいただいていません。

- **完了：** <!--=sprint-swp-->83<!--/=--> SWPのうち<!--=done-swp-->62<!--/=--> SWP（<!--=done-percent-->75<!--/=-->%）が完了しました。未完了の<!--=left-issues-->6<!--/=-->件はスプリント2へ繰り越します。
- **最初のマイルストーン**（検証環境の稼働）は、<!--=M1-plan-ja-->1/26<!--/=-->から<!--=M1-now-ja-->1/27<!--/=-->へ遅れる見込みです。残る4つのマイルストーンに変更はありません。
- **お客様へのお願い：** 1/20の会議で完納奨励金の計算方法を確定いただくこと、1/18の週にお送りする8件の確認事項にご回答いただくことの2点です（[一覧](#お客様へのお願い)）。

SWPは作業量を表すポイントです。1 SWPは集中作業<!--=hours-per-swp-->3<!--/=-->時間に相当します。

## ステータス

<!-- table:sprint-status-ja -->
| ステータス | 件数 | SWP合計 | 備考 |
| --- | --- | --- | --- |
| Todo | 0 | 0 | 本スプリントの作業はすべて着手済みです |
| In Progress | 2 | 9 | [#29] [#76]　いずれも残り1日以内の作業です |
| In Review | 1 | 5 | [#33]　レビューの指摘を修正中です |
| Blocked | 3 | 7 | [#166] [#122] [#123]　外部からの回答待ちです |
| Done | 16 | 62 | 各課題に記載した受入条件を満たしています |
| **スプリント1 合計** | **22** | **83** |  |
<!-- /table -->

完了した主な作業は、検証環境のインフラ、確定済みの取引の書き換えを防ぐ仕組みを備えたデータベース（37テーブル）、日付に基づく資格判定の関数、画面の共通部品、ログイン画面とマスタ画面の設計、完納奨励金の最初の2つの計算関数です。お問い合わせしていた2件（[#163]、[#164]）は、設計時の前提どおりとのご回答をいただきました。

## バーンダウン

![スプリント1 バーンダウンチャート](./progress/burndown-sprint-1.ja.svg)

<!-- table:burndown-ja -->
| 営業日終了時点 | 1/4 | 1/5 | 1/6 | 1/7 | 1/8 | 1/11 | 1/12 | 1/13 | 1/14 | 1/15 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 計画 | 83 | 83 | 77 | 61 | 58 | 43 | 33 | 24 | 10 | 0 |
| 実績 | 83 | 83 | 83 | 69 | 61 | 55 | 38 | 36 | 25 | 21 |
<!-- /table -->

計画との差が生じたのは、次の3点です。

1. **序盤の1日の遅れ。** データベースの構築（[#25]）の完了が、1/6から1/7になりました。テーブル群の間で互いに参照し合う関係が3か所あり、別の手順に分ける必要があったためです。後続の3件（[#26]、[#27]、[#28]）も1日ずつ遅れ、スプリント内では取り戻せませんでした。
2. **1/14以降の外部からの回答待ち。** 完納奨励金に関するご回答（[#122]、[#123]）を1/14と1/15に見込んでいましたが、1/20に精算部門の内部会議が必要とのことでした。AWSによるメール送信の承認待ち（[#166]）と合わせて<!--=left-outside-->7<!--/=--> SWPです。
3. **終盤に残った開発側の作業。** 残り<!--=left-ours-->14<!--/=--> SWPは[#29]、[#33]、[#76]です。特に[#33]は、スプリント2で3名が最初に着手する作業の前提となるため、優先して対応します。

## 遅延リスク

| リスク | 課題 | 影響するマイルストーン | 対応 | 担当・期日 |
| --- | --- | --- | --- | --- |
| **API共通処理がレビューで差し戻しとなりました。** ログイン、営業日、参加者情報の作業が待ち状態です | [#33] → [#34]、[#38]、[#42]、[#45] | M1は<!--=M1-now-ja-->1/27<!--/=-->へ遅れています。さらに1日遅れると、M1は<!--=M1-if-api-frame-late-ja-->1/28<!--/=-->、M2は<!--=M2-now-ja-->2/26<!--/=-->から<!--=M2-if-api-frame-late-ja-->3/1<!--/=-->になります | 修正と再レビューを同じ日に行います。待ち時間には、[#42]と[#45]のうちデータベース関数の部分を先に進めます | 修正：BE-02、レビュー：TL-01（1/18）。先行作業：BE-01、FS-01（1/18） |
| **完納奨励金の計算方法が確定していません。** 税抜・税込のどちらを基準とするか、交付率が何段階かの2点が未確定です | [#122]、[#123] → [#136]、[#167] | M4（<!--=M4-now-ja-->4/15<!--/=-->）。<!--=incentive-latest-ja-->3/8<!--/=-->までにご回答いただければ、どのマイルストーンにも影響しません | 会議でお選びいただけるよう、数値例の一覧をお送りします。1/29までに確定しない場合は、お送り済みの前提で作業を進め、前提と異なった場合の修正範囲を明記します | 数値例の送付：BR-01（1/18）。結果の確認：PL（1/21）、判断：PL（1/29） |
| **取引確定処理の完了予定日が、ベトナムの旧正月休暇の直前です。** 2/4～2/10は開発側が休業のため、スプリント3の稼働日は5日です | [#70] | 1日遅れると完了は休暇明けとなり、M2は<!--=M2-if-before-tet-late-ja-->3/1<!--/=-->、M3は<!--=M3-now-ja-->3/23<!--/=-->から<!--=M3-if-before-tet-late-ja-->3/24<!--/=-->になります | 2/1の週は、[#70]の担当者に他の作業を割り当てません。スプリント3の範囲は開始前に確定します | 範囲の確定：PL（1/29）。[#70]の進捗確認：TL-01（2/2） |
| **データベースのテスト3件の結果が安定していません。** 自動リリースに必要なテストです | [#29] → [#22] | 完了が<!--=db-tests-latest-ja-->1/20<!--/=-->を過ぎた場合はM1 | テストごとに専用のデータを用意します。テストに依存しない部分は先に構築します | 修正：QA-01（1/18）。ビルド部分の構築：INF-01（1/18） |
| **外部宛メール送信について、AWSの承認が下りていません** | [#166] → [#23]、[#139] | <!--=aws-latest-ja-->3/23<!--/=-->までに承認されれば影響はありません | AWSからの質問に回答します。承認までは、確認済みのアドレスへの試験送信で作業を進めます | 回答：INF-01（1/18）、再確認：INF-01（1/25） |

## マイルストーンの見込み

<!-- table:milestones-ja -->
| マイルストーン | 計画 | 現時点の見込み | 差異 |
| --- | --- | --- | --- |
| M1. 検証環境の稼働（二段階認証ログイン、自動リリース） | 1/26 | 1/27 | 1営業日の遅れ |
| M2. 相対取引の一連の流れ（入荷受付～取引確定） | 2/26 | 2/26 | なし |
| M3. 日次締めと会計用CSVの出力 | 3/23 | 3/23 | なし |
| M4. 完納奨励金の計算結果が確認済みの計算表と一致 | 4/15 | 4/15 | なし |
| M5. 開発完了（5月の結合・総合テストへ移行可能） | 4/22 | 4/22 | なし |
<!-- /table -->

## お客様へのお願い

**1/20の会議では、** 完納奨励金について次の3点の確定をお願いいたします。

- 税抜・税込のどちらの金額を基準とするか（[#122]）
- 交付率の段階と、それぞれの基準額（[#122]）
- 月の途中で規程が変わる場合の計算方法（[#123]）

**1/18の週には、** 次の8件をお送りします。日本の営業日で5日以内のご回答をお願いいたします。

<!-- table:questions-ja -->
| 確認事項 | 送付日 | ご回答希望日 | 回答を待つ作業 |
| --- | --- | --- | --- |
| [#81] 修正依頼票の承認者と承認段階（金額による区分の有無） | 1/18 | 1/25 | [#84] |
| [#104] 規程改定「年4回まで」の数え方（暦年・年度） | 1/19 | 1/26 | [#106] |
| [#110] 会計用CSVの文字コードと消費税の端数処理の単位 | 1/20 | 1/27 | [#116] |
| [#97] 通信断のときも継続が必要な業務 | 1/20 | 1/27 | [#62] [#99] |
| [#111] 締め済みの日を再度開くことの可否 | 1/21 | 1/28 | [#118] |
| [#89] 分割引渡しの回数上限、確認者、資格を失った買い手への引渡し | 1/21 | 1/28 | [#93] |
| [#60] 目利きの等級区分と、市場で印刷する伝票の様式 | 1/22 | 1/29 | [#65] [#67] |
| [#162] クラウドの契約者、保守可能な時間帯、メール送信用ドメイン、「重要」通知の種類と宛先、利用端末 | 1/22 | 1/29 | [#23] |
<!-- /table -->

## スプリント2（1/18～1/29）

- 予定していた範囲に変更はありません（<!--=next-issues-->25<!--/=-->件、<!--=next-swp-->107<!--/=--> SWP）。スプリント1から繰り越す開発側の作業は、約<!--=left-hours-->15<!--/=-->時間分です。
- スプリント2の終了時点で、検証環境での二段階認証ログインとマスタ登録が可能になります。
- <!--=next-late-->[#62] [#154]<!--/=-->（入荷受付画面、変更履歴の照会画面）は、スプリント終了後の<!--=next-late-done-ja-->2/1<!--/=-->に完了する見込みです。

<!-- links -->
[#22]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/22
[#23]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/23
[#25]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/25
[#26]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/26
[#27]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/27
[#28]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/28
[#29]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/29
[#33]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/33
[#34]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/34
[#38]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/38
[#42]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/42
[#45]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/45
[#60]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/60
[#62]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/62
[#65]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/65
[#67]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/67
[#70]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/70
[#76]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/76
[#81]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/81
[#84]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/84
[#89]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/89
[#93]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/93
[#97]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/97
[#99]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/99
[#104]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/104
[#106]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/106
[#110]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/110
[#111]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/111
[#116]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/116
[#118]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/118
[#122]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/122
[#123]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/123
[#136]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/136
[#139]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/139
[#154]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/154
[#162]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/162
[#163]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/163
[#164]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/164
[#166]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/166
[#167]: https://github.com/quynhhtt-2895/sakura-market-backlog/issues/167
