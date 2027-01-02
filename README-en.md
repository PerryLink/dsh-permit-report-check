# dsh-permit-report-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,445** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-permit-report-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-permit-report-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for administrative licensing desks and compliance officers. It reads a JSON or YAML administrative-permit processing ledger (applicant header plus one row per application) and evaluates rules `PR-001` through `PR-007` in `rules/permit-report-check.yaml` (`2026.1`) covering submission tracking for listed required materials, acceptance-before-decision ordering, consistency against ledger-recorded promised due dates, institutional decision vocabularies, permit certificate numbers on approvals, header applicant/matter declarations, and duplicate permit-item detection.

> **Statutory Deadline & Statute-Version Notice**: Under China's Administrative Licensing Law, statutory deadlines are counted in business days (Article 82), may be extended (Article 42), and exclude hearings, inspections, and expert reviews (Article 45). Consequently, this plugin never hardcodes statutory day counts: `PR-003` compares only against the ledger's own promised due date (`dueAt`) and ignores `legalDays`. Reference verification reviewed the 2003 promulgated text without the 2019 amendment, so all rules are capped at `warn` or `info`.

![dsh-permit-report-check tool card screenshot](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PR-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/PR-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Expected summary: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Submission & certificate-number closure (`PR-001`, `PR-005`)**: Verifies every row listing `requiredItems` records `submittedItems`, and every row whose decision matches an approval marker includes `certificateNo`.
- **Acceptance, decision & promised-deadline chronology (`PR-002`, `PR-003`)**: Confirms `acceptedAt` is not later than `decidedAt` (same day counts as on time) and that `decidedAt` falls between `acceptedAt` and ledger-declared `dueAt`; unparseable dates are flagged explicitly.
- **Header completeness, uniqueness & decision vocabularies (`PR-006`, `PR-007`, `PR-004`)**: Checks `applicant` and `matter` in the header, detects duplicate `permitType` entries (ignoring whitespace), and supports institutional decision vocabularies (`values`, empty by default and routed to `skipped`).
- **17-column normalization with fail-fast guard**: Normalizes Chinese and English headers into 17 canonical fields and rejects unrecognized tables instead of silently passing.
- **Offline & zero side effects**: Pure ESM with zero network calls, zero model invocations, and zero edits to source ledgers.

## How It Works

![dsh-permit-report-check workflow diagram](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

The plugin registers a single tool, `permit_report_check`. It loads a JSON or YAML ledger from `file` or inline `material`, normalizes headers into 17 canonical fields, evaluates all 7 rules in `rules/permit-report-check.yaml`, and routes each rule cleanly into `issues[]`, `skipped[]`, or clean pass, returning both `markdown` and `reportJson`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `permit_report_check` | Run `PR-001`–`PR-007` closure and chronology checks on a permit processing ledger | `file`, `material`, `rulesFile`, `only` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, tool parameters, the 7-rule table, and ledger schema examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be configured in `cordis.yml` / profile patches. Rule-level parameters (`PR-004` decision vocabulary, `PR-005` approval markers, `PR-006` required header fields) live in `rules/permit-report-check.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local ledger files (`writes: []`, `network: false`, `external: []`). Makes no network requests, calls no models, and writes nothing to disk.
- **Licensing & legal boundary**: Surfaces internal ledger gaps and date mismatches only; it does not compare required materials against official service guides, assess decision legality, or determine statutory lateness. All licensing decisions remain with human reviewers.
- **Transparent skipping**: `PR-004` (empty `values`), `PR-003` (missing `dueAt`), and `PR-007` (missing `permitType`) report explicitly under `skipped`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Configure institutional decision vocabularies**: Copy `rules/permit-report-check.yaml`, populate `values` for `PR-004` (and optionally add `window` to `PR-006`), then load via `rulesFile`.
- **Targeted rule runs**: Pass `only: ["PR-002", "PR-005"]` on tool invocation to focus on date ordering and certificate-number closure.

## FAQ

**Q: If `dueAt` is blank, will `PR-003` compute deadlines from `legalDays`?**
A: No. Statutory deadlines depend on working days, extensions, and statutory exclusions; `PR-003` never reads `legalDays` and reports under `skipped` when `dueAt` is blank.

**Q: What if two parallel permit applications share the same `permitType`?**
A: `PR-007` flags duplicates for human confirmation; differentiate parallel filings in the permit or material column rather than deleting valid rows.

**Q: Why is `PR-004` skipped in the default sample?**
A: Decision wording varies across agencies, so `PR-004` ships with an empty `values` list until configured.

## Ecosystem & Interoperability

`dsh-permit-report-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements approval and project-compliance plugins such as [dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check) and [dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
