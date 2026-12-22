# dsh-permit-report-check 配置与规则参考

本文档汇总 `dsh-permit-report-check` 的插件配置键、工具参数、规则级参数、7 条内置规则明细及台账格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/permit-report-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-permit-report-check
      name: dsh-permit-report-check
      config:
        disabledRules: [PR-004]
        timeoutMs: 180000
```

## 工具参数（`permit_report_check`）

| 参数 | 类型 | 说明 |
|---|---|---|
| `file` | `string` | 材料文件绝对路径（JSON 或 YAML），与 `material` 二选一 |
| `material` | `string` | 内联材料文本（JSON 或 YAML），与 `file` 二选一 |
| `rulesFile` | `string` | 覆盖配置中的规则库路径 |
| `only` | `string[]` | 仅执行指定的规则 ID；留空时沿用 `onlyRules` |

## 内置规则清单（`rules/permit-report-check.yaml`，版本 `2026.1`）

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `PR-001` | 每条填写了申请材料（`requiredItems`）的行须记录提交情况（`submittedItems`） | `warn` | `derived-from-principle` |
| `PR-002` | 受理日期（`acceptedAt`）不晚于决定日期（`decidedAt`） | `warn` | `derived-from-principle` |
| `PR-003` | 决定日期落在受理日期与台账自填承诺办结日（`dueAt`）之间（不内置法定期限） | `info` | `institutional-configuration` |
| `PR-004` | 决定结果取自本机构口径词表（出厂 `values` 为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `PR-005` | 决定结果命中准予标记的记录须填写许可证号（`certificateNo`） | `warn` | `derived-from-principle` |
| `PR-006` | 表头声明申请人（`applicant`）与申请事项（`matter`） | `warn` | `derived-from-principle` |
| `PR-007` | 许可事项（`permitType`）在表内唯一（忽略空白差异） | `warn` | `derived-from-principle` |

### 常用规则级参数

- **`PR-001` (`conditionField` / `requiredFields`)**：申请材料栏有值时要求提交情况栏有值。
- **`PR-003` (`notAfterField`)**：仅比对台账自填的承诺办结日 `dueAt`，不读取 `legalDays`、不按天数推算。
- **`PR-004` (`values`)**：本机构决定结果词表，如 `[准予, 不予, 不予受理, 终止, 补正后准予]`；出厂为空。
- **`PR-005` (`conditionValues`)**：表示准予的取值，默认 `[准予, 准予许可, 通过, 同意, 已办结, 批准]`。
- **`PR-006` (`fields`)**：表头必填字段，默认 `[applicant, matter]`，可按需追加 `window`。
- **`PR-007` (`field`)**：表内唯一校验列，默认 `permitType`。

## 材料格式（JSON / YAML）

表头与行支持中英文别名归一到 17 个规范栏目；如不识别任何已知列名将拒绝读取。

```yaml
applicant: 某某公司
matter: 某某建设项目环评审批
window: 综合受理窗口
rows:
  - { 序号: '1', 许可事项: 建设项目环境影响评价文件审批, 许可机关: 某某生态环境局,
      申请材料: 环境影响报告书全本及公众参与说明, 已提交材料: 全本及说明各1份,
      受理日期: 2026-03-01, 承诺办结日: 2026-03-20, 决定日期: 2026-03-15,
      决定结果: 准予, 许可证号: XK-2026-001 }
```
