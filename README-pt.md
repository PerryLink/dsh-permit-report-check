# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-permit-report-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH), voltado a guichês de licenciamento administrativo e equipes de conformidade. Lê registros de tramitação de licenças em JSON ou YAML e avalia `PR-001`–`PR-007` em `rules/permit-report-check.yaml` (`2026.1`): controle de entrega de documentos exigidos, ordem entre protocolo e decisão, consistência com o prazo prometido (`dueAt`), vocabulário institucional de decisões, número do certificado em aprovações, cabeçalho requerente/assunto e detecção de duplicidades.

> **Aviso sobre prazos legais e versão normativa**: Pela Lei de Licenciamento Administrativo da RPC, os prazos legais contam-se em dias úteis (art. 82), podem ser prorrogados (art. 42) e excluem audiências, inspeções e perícias (art. 45). Por isso o plugin não fixa dias legais: `PR-003` compara apenas com `dueAt` e ignora `legalDays`. A revisão baseou-se no texto de 2003 (sem a emenda de 2019), limitando todas as regras a `warn` ou `info`.

![Captura do cartão de ferramenta dsh-permit-report-check](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Execute no chat a amostra incluída (`samples/quickstart/input/PR-001-unsafe.json`):

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. Para reproduzir o resultado esperado offline no repositório local:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (saída completa em `samples/quickstart/expected/result.json`).

![Captura de início rápido](docs/assets/quickstart.png)

## Principais recursos

- **Fechamento de entrega e número do certificado (`PR-001`, `PR-005`)**: Confere `submittedItems` para linhas com `requiredItems` e exige `certificateNo` em decisões aprovadas.
- **Cronologia de protocolo, decisão e prazo prometido (`PR-002`, `PR-003`)**: Verifica `acceptedAt <= decidedAt` e `decidedAt` entre `acceptedAt` e `dueAt`, reportando datas inválidas.
- **Cabeçalho, unicidade e vocabulário de decisão (`PR-006`, `PR-007`, `PR-004`)**: Valida `applicant`/`matter`, identifica `permitType` duplicado e aceita vocabulário institucional `values` (vazio por padrão → `skipped`).
- **Normalização de 17 colunas com recusa segura**: Mapeia cabeçalhos em chinês/inglês para 17 campos canônicos e recusa tabelas não reconhecidas.
- **Offline e sem efeitos colaterais**: ESM puro, sem rede, sem chamadas de modelo e sem alterar arquivos de origem.

## Como funciona

![Diagrama de fluxo do dsh-permit-report-check](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

Registra uma única ferramenta, `permit_report_check`, carrega um registro JSON/YAML via `file` ou `material`, normaliza 17 campos canônicos, executa 7 regras e retorna `issues[]`, `skipped[]`, `markdown` e `reportJson`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `permit_report_check` | Executa `PR-001`–`PR-007` sobre um registro de licenciamento administrativo | `file`, `material`, `rulesFile`, `only` |

Veja todas as chaves, parâmetros e regras em [docs/configuration.md](docs/configuration.md). Renderiza no cartão padrão do DSH sem painéis ou comandos slash extras.

## Configuração

Todas as 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser ajustadas em `cordis.yml` / profile patch; parâmetros por regra ficam em `rules/permit-report-check.yaml`. Detalhes em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas o arquivo local especificado (`writes: []`, `network: false`, `external: []`).
- **Limite jurídico e decisório**: Aponta apenas lacunas internas e divergências de datas; não julga legalidade nem atraso estatutário.
- **Pulos transparentes**: `PR-004` (`values` vazio), `PR-003` (sem `dueAt`) e `PR-007` (sem `permitType`) entram explicitamente em `skipped`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: 100% local e offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Vocabulário institucional**: Copie `rules/permit-report-check.yaml`, preencha `values` em `PR-004` (e opcionalmente `window` em `PR-006`) e carregue via `rulesFile`.
- **Execução direcionada**: Passe `only: ["PR-002", "PR-005"]` para auditar apenas datas e números de certificado.

## FAQ

**P: Se `dueAt` estiver vazio, `PR-003` calcula o prazo via `legalDays`?**
R: Não. `PR-003` nunca lê `legalDays` e entra em `skipped` quando `dueAt` está vazio.

**P: E se dois pedidos paralelos compartilharem `permitType`?**
R: `PR-007` apenas sinaliza duplicidade para revisão humana; diferencie os itens na coluna apropriada.

**P: Por que `PR-004` entra em `skipped` na amostra padrão?**
R: A redação varia entre órgãos, então `values` vem vazio até ser configurado.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink, integrável com `dsh-eia-guide-check` e `dsh-pipeline-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licença [Apache-2.0](LICENSE).
