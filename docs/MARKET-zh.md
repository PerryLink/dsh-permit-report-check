# 许可办理核对（dsh-permit-report-check）

面向行政审批窗口与合规岗人员的纯本地只读 DeepSeek Harness 插件。读取 JSON / YAML 格式的行政许可办理台账（申请人表头 + 逐条申请行），按随包版本化规则库 `rules/permit-report-check.yaml`（`PR-001`–`PR-007`）逐行核对申请材料提交记录、受理与决定日期先后、承诺办结日、机构决定口径、准予记录许可证号、表头要素及重复登记，输出精确到行与栏的复核差异清单。

> **法定办理期限与条文版本边界提示**：《中华人民共和国行政许可法》第八十二条规定法定期限按工作日计算，第四十二条允许依法延长，第四十五条排除听证、检验、检测、专家评审等时间；因此本插件不内置法定天数，`PR-003` 仅比对台账自填的承诺办结日（`dueAt`），不读取 `legalDays` 列。本规则库所阅文本为 2003 年公布版本，2019 年修正文本未附带，所有规则严重级均封顶 `warn` 或 `info`。

## 30 秒试跑

```sh
dsh plugin --profile <name> add dsh-permit-report-check
```

装完后直接发送：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

自带样例：`samples/quickstart/input/PR-001-unsafe.json`，预期摘要：`permit_report_check: 1 issue(s) — error 0, warn 1, info 0`、`skipped: 1`。

## 核心能力

- **材料提交与许可证号闭环（`PR-001`、`PR-005`）**：核对 `requiredItems` 对应 `submittedItems` 留痕，准予决定须填写 `certificateNo`。
- **受理、决定与承诺办结日时序（`PR-002`、`PR-003`）**：核对受理不晚于决定，且决定日期落在受理日与 `dueAt` 之间。
- **表头要素、唯一性与机构口径（`PR-006`、`PR-007`、`PR-004`）**：核对申请人与事项表头、排查重复登记、支持本机构决定词表 `values`。
- **17 列中英文归一与纯本地只读**：`network: false`、`writes: []`，未配置或缺列显式进入 `skipped`。

## 配置与边界

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）详见 [docs/configuration.md](configuration.md)。插件仅提示台账内部缺漏与日期不一致，不判定许可决定是否合法、是否逾期或是否应予受理。
