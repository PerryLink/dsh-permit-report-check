# dsh-permit-report-check 截图分镜（Screenshot Storyboard）

用于维护 DSH Desktop 市场展示素材与回归校验，所有截图均基于脱敏样例 `samples/quickstart/input/PR-001-unsafe.json`。

## 镜头 1：工具结果卡总览（现有主图）

- **素材路径**：`docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png`
- **展示重点**：`permit_report_check` 单次执行后的结构化结果卡，清晰呈现 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`。

## 镜头 2：工作流程示意

- **素材路径**：`docs/assets/dsh-permit-report-check-flow-v5-light.svg`
- **展示重点**：17 列归一 → `PR-001`–`PR-007` 规则执行 → `issues[]` / `skipped[]` 三态分流的纯本地只读流程。

## 镜头 3：快速上手演示（Quickstart）

- **素材路径**：`docs/assets/quickstart.png`
- **触发提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **脱敏要求**：仅使用随包样例数据，不含真实申请人、证照编号或审批机构内部信息，保持 `warn`/`info` 封顶口径一致。
