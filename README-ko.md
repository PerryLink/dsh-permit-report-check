# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 기본 PTC 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인
<!-- /automd:compat -->

## 개요

`dsh-permit-report-check`는 행정 인허가 창구 및 컴플라이언스 담당자를 위한 오프라인 로컬 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 행정허가 처리 대장을 읽어 내장 규칙집 `rules/permit-report-check.yaml`(`PR-001`–`PR-007`, 버전 `2026.1`)에 따라 신청 서류 제출 기록, 접수일·결정일 순서, 대장 기재 약속 처리 기한, 기관 결정 어휘, 허가증 번호, 헤더 신청인·사항 선언 및 중복 등록을 행 단위로 검증합니다.

> **법정 처리 기한 및 조문 버전 경계 안내**: 중국 행정허가법상 법정 기한은 영업일 기준(제82조)이며 연장(제42조) 및 청문·검사·전문가 심사 기간 제외(제45조)가 적용됩니다. 따라서 본 플러그인은 법정 일수를 내장하지 않으며, `PR-003`은 대장에 직접 기재된 약속 기한(`dueAt`)만 비교하고 `legalDays` 열은 읽지 않습니다. 참조 조문은 2003년 공포본 기준(2019년 개정본 미포함)이며 모든 규칙의 심각도는 `warn` 또는 `info`로 상한 제한됩니다.

![dsh-permit-report-check 도구 카드 스크린샷](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에서 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. 대화에서 내장 빠른 시작 샘플(`samples/quickstart/input/PR-001-unsafe.json`)을 실행합니다:

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 로컬 저장소 디렉터리에서 오프라인으로 재현하려면:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

예상 요약: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1`(전체 결과는 `samples/quickstart/expected/result.json`).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **서류 제출 및 허가증 번호 완결성(`PR-001`, `PR-005`)**: `requiredItems`가 기재된 행의 `submittedItems` 기록 여부와 승인 결정 행의 `certificateNo` 기재를 확인합니다.
- **접수·결정·약속 기한 시계열 검증(`PR-002`, `PR-003`)**: 접수일이 결정일보다 늦지 않은지, 결정일이 접수일과 `dueAt` 사이인지 점검하고 파싱 불가 날짜를 별도 표시합니다.
- **헤더 요소·중복 탐지·기관 결정 어휘(`PR-006`, `PR-007`, `PR-004`)**: 헤더의 신청인/사항 확인, `permitType` 중복 탐지, 기관 결정 어휘 `values` 검증(기본값 비어 있음 → `skipped`)을 지원합니다.
- **17개 열 정규화 및 안전 거부**: 중문/영문 열 이름을 17개 표준 필드로 매핑하며, 인식 가능한 열이 없으면 오판 방지를 위해 읽기를 거부합니다.
- **완전 오프라인·무부작용**: 순수 ESM, 네트워크 미사용, 모델 미호출, 원본 대장 무수정.

## 동작 원리

![dsh-permit-report-check 워크플로 다이어그램](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

단일 도구 `permit_report_check`를 등록하여 `file` 또는 `material`로 JSON/YAML 대장을 불러온 뒤 17개 표준 열로 정규화하고 7개 규칙을 평가하여 `issues[]`, `skipped[]` 및 `markdown`/`reportJson`을 출력합니다.

## 명령어, 도구 및 UI

| 도구명 | 역할 | 주요 매개변수 |
|---|---|---|
| `permit_report_check` | 행정허가 처리 대장에 대한 `PR-001`–`PR-007` 완결성·시계열 검증 | `file`, `material`, `rulesFile`, `only` |

전체 설정 키, 도구 매개변수, 규칙 표는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 별도 패널 없이 DSH 도구 카드에 표시됩니다.

## 설정

전체 5개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml`/profile patch에서 조정할 수 있으며, 규칙별 매개변수는 `rules/permit-report-check.yaml`에 저장됩니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 대장 파일만 읽기(`writes: []`, `network: false`, `external: []`).
- **심사 및 법적 경계**: 대장 내부의 누락과 날짜 불일치만 표시하며, 안내서 대조나 허가 결정의 적법성·기한 초과 여부는 판단하지 않습니다.
- **투명한 건너뜀**: `PR-004`의 빈 `values`, `PR-003`의 `dueAt` 누락, `PR-007`의 허가 사항 열 누락은 모두 `skipped`에 명시됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 로컬 오프라인(Windows / macOS / Linux)

## 확장 및 고급 활용

- **기관 결정 어휘 설정**: `rules/permit-report-check.yaml`을 복사해 `PR-004` `values`나 `PR-006` 헤더 필드를 채운 뒤 `rulesFile`로 로드하세요.
- **핵심 규칙 지정 실행**: `only: ["PR-002", "PR-005"]`를 전달해 날짜 순서와 허가증 번호만 빠르게 점검할 수 있습니다.

## FAQ

**Q: `dueAt`이 비어 있으면 `legalDays`로 기한을 자동 계산하나요?**
A: 아니요. 법정 기한은 영업일 및 연장·제외 사유가 있어 `legalDays`를 읽지 않으며 `PR-003`은 `skipped`로 처리됩니다.

**Q: 동일 프로젝트의 병행 사항 이름이 같아 `PR-007`이 표시되면 어떻게 하나요?**
A: 수동 확인용 중복 알림입니다. 실제 병행 신청이라면 사항명 또는 서류란에서 구분해 주세요.

**Q: 기본 샘플에서 `PR-004`가 `skipped`인 이유는?**
A: 기관마다 결정 표현이 달라 `values` 기본값이 비어 있기 때문입니다. 설정 후 자동 적용됩니다.

## 생태계 및 상호운용

PerryLink DeepSeek Harness 플러그인 제품군의 일부이며 `dsh-eia-guide-check`, `dsh-pipeline-check` 등과 연계할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 참고하세요. [Apache-2.0](LICENSE) 라이선스입니다.
