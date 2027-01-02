# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-permit-report-check` 是一款面向行政審批視窗與合規人員的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的行政許可辦理台帳（申請人表頭加每條申請一列），依據隨套件版本化規則庫 `rules/permit-report-check.yaml`（`PR-001`–`PR-007`，版本 `2026.1`）逐項核對申請材料提交紀錄、受理與決定日期先後、決定日期與台帳自填承諾辦結日關係、機構決定結果口徑、准予紀錄許可證號齊備性、表頭申請人與事項聲明以及許可事項重複登記，輸出精確到列與欄的覆核差異清單。

> **法定辦理期限與條文版本邊界提示**：《中華人民共和國行政許可法》第八十二條規定法定期限按工作日計算（不含法定節假日），第四十二條允許依法延長，第四十五條將聽證、檢驗、檢測、專家評審等時間排除在期限之外；因此本外掛不內建任何法定天數，`PR-003` 僅比對台帳自填的承諾辦結日（`dueAt`），不讀取法定期限欄。本規則庫所閱文本為 2003 年公布版本，2019 年修正文本未附帶，所有規則嚴重級均封頂 `warn` 或 `info`。

![dsh-permit-report-check 工具卡片截圖](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. 在對話中使用隨附快速體驗範例（`samples/quickstart/input/PR-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本機專案目錄離線重現預期結果，可執行：

```bash
pnpm run build && node samples/quickstart/run.mjs
```

預期摘要：`permit_report_check: 1 issue(s) — error 0, warn 1, info 0`，`skipped: 1`（完整結果見 `samples/quickstart/expected/result.json`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **材料提交與許可證號閉環（`PR-001`、`PR-005`）**：核對凡填寫了申請材料（`requiredItems`）的列須記錄提交情況（`submittedItems`）；凡決定結果命中准予標記的紀錄須填寫許可證號（`certificateNo`）。
- **受理、決定與承諾辦結日期核對（`PR-002`、`PR-003`）**：核對受理日期不晚於決定日期（同一天視為不晚於），以及決定日期落在受理日期與台帳自填承諾辦結日（`dueAt`）之間；無法解析的日期單獨報出。
- **表頭要素、唯一性與機構結果詞表（`PR-006`、`PR-007`、`PR-004`）**：核對表頭是否聲明申請人與申請事項、許可事項是否在表內重複登記；支援依機構結果詞表（`values`）核對決定結果（出廠留空並進入 `skipped`）。
- **17 欄規範正規化與拒讀兜底**：自動對應中英文欄位名稱至 17 個規範欄位；若輸入不含任何已知欄位名稱將直接拒讀，避免誤判。
- **純離線零副作用**：純 ESM、不連網、不呼叫模型、不修改來源台帳檔案。

## 工作原理

![dsh-permit-report-check 工作流程圖](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

外掛註冊單一工具 `permit_report_check`。呼叫時從本機檔案（`file`）或內嵌文字（`material`）載入 JSON/YAML 台帳，正規化至 17 個規範欄位後執行 `rules/permit-report-check.yaml` 中的 7 條規則，依「命中進 `issues[]`、無法執行進 `skipped[]`、通過則無差異」三態分流輸出 `markdown` 與 `reportJson`。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
|---|---|---|
| `permit_report_check` | 對行政許可辦理台帳執行 `PR-001`–`PR-007` 閉環與時序核對 | `file`、`material`、`rulesFile`、`only` |

完整外掛設定鍵、工具參數、7 條規則明細及台帳格式範例詳見 [docs/configuration.md](docs/configuration.md)。外掛不新增獨立面板或斜線命令，結果透過 DSH 工具卡片展示。

## 配置

全部 5 個外掛設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中調整；規則級參數（如 `PR-004` 決定詞表、`PR-005` 准予標記、`PR-006` 表頭必填欄位）保存於 `rules/permit-report-check.yaml`。完整設定表見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本機台帳檔案（`writes: []`、`network: false`、`external: []`），不連網、不呼叫模型、不寫入磁碟。
- **審批與法律邊界**：僅列出台帳內部可逐條指認的缺漏與日期不一致，不核對材料清單是否與辦事指南一致，不判定許可決定是否合法、是否逾期或是否應予受理，許可決定完全留給審批人。
- **未設定與缺欄透明跳過**：`PR-004` 出廠 `values` 為空、`PR-003` 缺少 `dueAt` 或 `PR-007` 缺少許可事項欄時，均明確記入 `skipped`，不靜默通過。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本機離線，支援 Windows / macOS / Linux

## 擴充與進階

- **設定本機構決定結果詞表**：複製 `rules/permit-report-check.yaml`，為 `PR-004` 填入 `values`，或依需求在 `PR-006` 追加 `window` 表頭欄位，再透過 `rulesFile` 載入。
- **定向抽查關鍵規則**：呼叫工具時傳入 `only: ["PR-002", "PR-005"]` 即可快速覆核受理/決定時序與許可證號閉環。

## FAQ

**Q：承諾辦結日（`dueAt`）為空時，外掛會讀取「法定期限」欄自動算逾期嗎？**
A：不會。法定期限按工作日計算且存在延長與扣除情形，外掛不讀取 `legalDays` 欄，`dueAt` 為空時 `PR-003` 會進入 `skipped`。

**Q：同一專案下兩個並行事項名稱相同被 `PR-007` 報出怎麼辦？**
A：`PR-007` 僅提示重複登記以便人工覆核；確屬多事項並行申請時，可在材料或事項名稱欄加以區分。

**Q：為什麼 `PR-004` 在預設範例中進入 `skipped`？**
A：各機構決定結果措辭不同，`PR-004` 的 `values` 預設為空，設定本機構口徑後即自動生效。

## 生態與互操作

`dsh-permit-report-check` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-eia-guide-check`、`dsh-pipeline-check` 等審批與專案合規外掛配合使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。問題排查見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，變更紀錄見 [CHANGELOG.md](CHANGELOG.md)，安全揭露見 [SECURITY.md](SECURITY.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
