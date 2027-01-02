# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-permit-report-check` は行政許認可窓口およびコンプライアンス担当者向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式の行政許可処理台帳を読み込み、同梱ルール集 `rules/permit-report-check.yaml`（`PR-001`–`PR-007`、バージョン `2026.1`）に基づき、申請書類の提出記録、受理日と決定日の前後関係、台帳記載の約束期限日、組織の決定語彙、許可証番号、ヘッダー申請者・事項宣言、重複登録を行単位で検証します。

> **法定処理期限と条文バージョンの境界通知**：中国行政許可法では法定期限は営業日換算（第 82 条）であり、延長（第 42 条）や公聴会・検査・専門家審査の除外（第 45 条）が存在します。そのため本プラグインは法定日数を内蔵せず、`PR-003` は台帳自記の約束期限日（`dueAt`）のみを参照し `legalDays` を読み取りません。参照確認は 2003 年公布版に基づいており（2019 年改正版は未添付）、全ルールの重大度は `warn` または `info` を上限としています。

![dsh-permit-report-check ツールカード画面](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. チャットで同梱サンプル（`samples/quickstart/input/PR-001-unsafe.json`）を実行します：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. ローカルリポジトリからオフライン再現する場合：

```bash
pnpm run build && node samples/quickstart/run.mjs
```

期待されるサマリー：`permit_report_check: 1 issue(s) — error 0, warn 1, info 0`、`skipped: 1`（詳細は `samples/quickstart/expected/result.json`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **書類提出と許可証番号の整合（`PR-001`、`PR-005`）**：`requiredItems` 記載行の `submittedItems` 記録と、許可決定行の `certificateNo` 記載を検証します。
- **受理日・決定日・約束期限日の時系列検査（`PR-002`、`PR-003`）**：受理日が決定日以前であること、決定日が受理日と `dueAt` の範囲内にあることを確認し、解析不能な日付を報告します。
- **ヘッダー項目・重複検出・組織語彙（`PR-006`、`PR-007`、`PR-004`）**：`applicant`・`matter` の記載確認、重複 `permitType` 検出、組織決定語彙 `values` による照合（既定では空のため `skipped`）に対応します。
- **17 列正規化と安全拒否**：中英ヘッダーを 17 正規列へ変換し、未知形式の表は誤判定防止のため拒否します。
- **完全オフライン・副作用なし**：純 ESM、通信なし、モデル呼び出しなし、元台帳の編集なし。

## 動作の仕組み

![dsh-permit-report-check ワークフロー図](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

単一ツール `permit_report_check` を登録し、`file` または `material` から JSON/YAML 台帳を読み込んで 17 列へ正規化した後、7 ルールを評価し `issues[]`・`skipped[]` と `markdown` / `reportJson` を出力します。

## コマンド・ツール・UI

| ツール名 | 役割 | 主なパラメータ |
|---|---|---|
| `permit_report_check` | 行政許可台帳に対する `PR-001`–`PR-007` 整合・時系列検証 | `file`、`material`、`rulesFile`、`only` |

詳細な設定キー・パラメータ・ルール一覧は [docs/configuration.md](docs/configuration.md) を参照してください。DSH 標準ツールカードで結果を表示します。

## 設定

全 5 つのプラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を `cordis.yml` / profile patch で調整できます。ルール個別パラメータは `rules/permit-report-check.yaml` に保存されます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限**：指定されたローカル台帳ファイルのみ読み取り（`writes: []`、`network: false`、`external: []`）。
- **法的・審査境界**：台帳内部の欠落・日付不整合のみを提示し、案内要領との照合や処分の適法性・遅延判定は行いません。
- **透明なスキップ**：`PR-004` の `values` 空、`PR-003` の `dueAt` 欠落、`PR-007` の許可事項列欠落はいずれも `skipped` に明示記録されます。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：完全オフライン、Windows / macOS / Linux 対応

## 拡張と応用

- **組織の決定語彙設定**：`rules/permit-report-check.yaml` を複製して `PR-004` の `values` や `PR-006` のヘッダー項目を設定し `rulesFile` で読み込みます。
- **対象ルールの絞り込み**：`only: ["PR-002", "PR-005"]` を渡して時系列と許可証番号のみを重点確認できます。

## FAQ

**Q：`dueAt` が空の場合、`legalDays` から自動計算しますか？**
A：いいえ。法定期限は営業日や延長・除外に左右されるため `legalDays` は読まず、`dueAt` 空時は `PR-003` が `skipped` になります。

**Q：同一案件で同名の並行事項が `PR-007` に出た場合は？**
A：人手確認のための重複通知です。正当な並行申請であれば事項名や書類欄で区別してください。

**Q：既定サンプルで `PR-004` が `skipped` になる理由は？**
A：決定表記は機関ごとに異なるため `values` は初期値空です。設定後に有効化されます。

## エコシステムと相互運用

PerryLink DeepSeek Harness プラグインファミリーの一員であり、`dsh-eia-guide-check` や `dsh-pipeline-check` と連携できます。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)・[CHANGELOG.md](CHANGELOG.md)・[SECURITY.md](SECURITY.md) を参照してください。[Apache-2.0](LICENSE) ライセンスです。
