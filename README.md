# dsh-permit-report-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,445**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-permit-report-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-permit-report-check` 是一款面向行政审批窗口与合规岗人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的行政许可办理台账（申请人表头加每条申请一行），依据随包版本化规则库 `rules/permit-report-check.yaml`（`PR-001`–`PR-007`，版本 `2026.1`）逐项核对申请材料提交记录、受理与决定日期先后、决定日期与台账自填承诺办结日关系、本机构决定结果口径、准予记录许可证号齐备性、表头申请人与事项声明以及许可事项重复登记，输出精确到行与栏的复核差异清单。

> **法定办理期限与条文版本边界提示**：《中华人民共和国行政许可法》第八十二条规定法定期限按工作日计算（不含法定节假日），第四十二条允许依法延长，第四十五条将听证、检验、检测、专家评审等时间排除在期限之外；因此本插件不内置任何法定天数，`PR-003` 仅比对台账自填的承诺办结日（`dueAt`），不读取法定时限列。本规则库所阅文本为 2003 年公布版本，2019 年修正文本未附带，所有规则严重级均封顶 `warn` 或 `info`。

![dsh-permit-report-check 工具卡片截图](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/PR-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm run build && node samples/quickstart/run.mjs
```

预期摘要：`permit_report_check: 1 issue(s) — error 0, warn 1, info 0`，`skipped: 1`（完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **材料提交与许可证号闭环（`PR-001`、`PR-005`）**：核对凡填写了申请材料（`requiredItems`）的行须记录提交情况（`submittedItems`）；凡决定结果命中准予标记（默认 `准予`、`准予许可`、`通过`、`同意`、`已办结`、`批准`）的记录须填写许可证号（`certificateNo`）。
- **受理、决定与承诺办结日期核对（`PR-002`、`PR-003`）**：核对受理日期不晚于决定日期（同一天视为不晚于），以及决定日期落在受理日期与台账自填承诺办结日（`dueAt`）之间；无法解析的日期单独报出。
- **表头要素、唯一性与机构结果词表（`PR-006`、`PR-007`、`PR-004`）**：核对表头是否声明申请人与申请事项、许可事项是否在表内重复登记（忽略空白差异）；支持按本机构结果词表（`values`）核对决定结果（出厂留空并进入 `skipped`）。
- **17 列规范归一与拒读兜底**：自动映射中英文列名至 17 个规范栏目；如输入不含任何已知列名将直接拒读，避免误判。
- **纯离线零副作用**：纯 ESM、不联网、不调用模型、不修改源台账文件。

## 工作原理

![dsh-permit-report-check 工作流程图](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

插件注册单个工具 `permit_report_check`。调用时从本地文件（`file`）或内联文本（`material`）加载 JSON/YAML 台账，归一至 17 个规范栏目后执行 `rules/permit-report-check.yaml` 中的 7 条规则，按“命中进 `issues[]`、无法执行进 `skipped[]`、通过则无差异”三态分流输出 `markdown` 与 `reportJson`。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `permit_report_check` | 对行政许可办理台账执行 `PR-001`–`PR-007` 闭环与时序核对 | `file`、`material`、`rulesFile`、`only` |

完整插件配置键、工具参数、7 条规则明细及台账格式示例详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（如 `PR-004` 结果词表、`PR-005` 准予标记、`PR-006` 表头必填字段）保存在 `rules/permit-report-check.yaml` 中。完整配置表与示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地台账文件（`writes: []`、`network: false`、`external: []`），不联网、不调用模型、不写盘。
- **审批与法律边界**：插件仅列出台账内部可逐条指认的缺漏与日期不一致，不核对材料清单是否与办事指南一致，不判定许可决定是否合法、是否逾期或是否应予受理，许可决定完全留给审批人。
- **未配置与缺列透明跳过**：`PR-004` 出厂 `values` 为空、`PR-003` 缺少 `dueAt` 或 `PR-007` 缺少许可事项列时，均显式记入 `skipped`，不静默通过。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **配置本机构决定结果词表**：复制 `rules/permit-report-check.yaml`，为 `PR-004` 填入 `values: [准予, 不予, 不予受理, 终止, 补正后准予]`，或按需在 `PR-006` 追加 `window` 表头字段，再通过 `rulesFile` 加载。
- **定向抽查关键规则**：调用工具时传入 `only: ["PR-002", "PR-005"]` 即可快速复核受理/决定时序与许可证号闭环。

## FAQ

**Q：承诺办结日（`dueAt`）为空时，插件会读取「法定时限」列自动算逾期吗？**
A：不会。法定时限按工作日计算且存在延长与扣除情形，插件不读取 `legalDays` 列，`dueAt` 为空时 `PR-003` 会进入 `skipped`。

**Q：同一项目下两个并行事项名称相同被 `PR-007` 报出怎么办？**
A：`PR-007` 仅提示重复登记以便人工复核；确属多事项并行申请时，可在材料或事项名称栏加以区分。

**Q：为什么 `PR-004` 在默认样例中进入 `skipped`？**
A：各机构决定结果措辞不同，`PR-004` 的 `values` 出厂为空，配置本机构口径后即自动生效。

## 生态与互操作

`dsh-permit-report-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)、[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check) 等审批与项目合规插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
