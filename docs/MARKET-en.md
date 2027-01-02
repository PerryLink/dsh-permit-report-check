# Permit Processing Check (dsh-permit-report-check)

An offline, local read-only DeepSeek Harness plugin for administrative licensing desks and compliance officers. It reads a JSON or YAML administrative-permit processing ledger and evaluates `PR-001`–`PR-007` in `rules/permit-report-check.yaml` (`2026.1`) for submission tracking, acceptance-before-decision ordering, promised due dates, institutional decision vocabularies, permit certificate numbers, header declarations, and duplicate permit-item detection.

> **Statutory Deadline & Statute-Version Notice**: Statutory deadlines depend on business days, extensions, and statutory exclusions. Consequently, `PR-003` compares only against ledger-declared `dueAt` and never reads `legalDays`. Reference verification reviewed the 2003 promulgated text without the 2019 amendment, so all rules are capped at `warn` or `info`.

## 30-Second Quick Start

```sh
dsh plugin --profile <name> add dsh-permit-report-check
```

Send this prompt right after install:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/PR-001-unsafe.json`. Expected summary: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1`.

## Core Capabilities

- **Submission & certificate-number closure (`PR-001`, `PR-005`)**: Checks `submittedItems` against `requiredItems` and ensures approvals include `certificateNo`.
- **Chronology checks (`PR-002`, `PR-003`)**: Verifies `acceptedAt <= decidedAt` and `decidedAt` within `acceptedAt`–`dueAt`.
- **Header completeness, uniqueness & decision vocabularies (`PR-006`, `PR-007`, `PR-004`)**: Checks `applicant`/`matter`, detects duplicate `permitType`, and supports configurable `values`.
- **17-column normalization & offline read-only safety**: `network: false`, `writes: []`; unconfigured or missing columns explicitly report in `skipped`.

## Configuration & Boundary

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) are documented in [docs/configuration.md](configuration.md). Surfaces internal ledger gaps and date mismatches only; all licensing decisions remain with human reviewers.
