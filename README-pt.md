# dsh-permit-report-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,445** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-permit-report-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-permit-report-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a balcões de licenciamento administrativo e profissionais de conformidade. Ele lê um registro de tramitação de licenças administrativas em JSON ou YAML (cabeçalho do requerente mais uma linha por processo) e avalia as regras `PR-001` a `PR-007` em `rules/permit-report-check.yaml` (`2026.1`), cobrindo rastreamento de entrega de materiais obrigatórios listados, ordem aceitação-antes-da-decisão, consistência frente às datas prometidas no registro, vocabulários institucionais de decisão, números de certificado em aprovações, declarações de requerente/assunto no cabeçalho e detecção de itens de licença duplicados.

> **Aviso sobre prazos legais e versão da norma**: Sob a Lei de Licenciamento Administrativo da China, prazos legais são contados em dias úteis (Artigo 82), podem ser prorrogados (Artigo 42) e excluem audiências, inspeções e perícias (Artigo 45). Por isso, este plugin nunca fixa contagens legais de dias: `PR-003` compara apenas com a data prometida do próprio registro (`dueAt`) e ignora `legalDays`. A verificação de referência revisou o texto promulgado em 2003 sem a emenda de 2019, então todas as regras ficam limitadas a `warn` ou `info`.

![dsh-permit-report-check tool card screenshot](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/PR-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Fechamento de protocolo e número de certificado (`PR-001`, `PR-005`)**: Verifica se cada linha com `requiredItems` registra `submittedItems` e se cada linha cuja decisão corresponde a um marcador de aprovação inclui `certificateNo`.
- **Cronologia de aceitação, decisão e prazo prometido (`PR-002`, `PR-003`)**: Confirma que `acceptedAt` não é posterior a `decidedAt` (o mesmo dia conta como no prazo) e que `decidedAt` está entre `acceptedAt` e `dueAt` declarado; datas não analisáveis são sinalizadas explicitamente.
- **Completude do cabeçalho, unicidade e vocabulários de decisão (`PR-006`, `PR-007`, `PR-004`)**: Verifica `applicant` e `matter` no cabeçalho, detecta entradas `permitType` duplicadas (ignorando espaços) e suporta vocabulários institucionais (`values`, vazio por padrão e direcionado a `skipped`).
- **Normalização de 17 colunas com guarda fail-fast**: Normaliza cabeçalhos chineses e ingleses em 17 campos canônicos e rejeita tabelas não reconhecidas em vez de passar silenciosamente.
- **Offline e sem efeitos colaterais**: ESM puro com zero chamadas de rede, zero invocações de modelo e zero edições nos registros de origem.

## Como funciona

![dsh-permit-report-check workflow diagram](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `permit_report_check`. Ele carrega um registro JSON ou YAML de `file` ou `material` inline, normaliza cabeçalhos em 17 campos canônicos, avalia todas as 7 regras em `rules/permit-report-check.yaml` e direciona cada regra para `issues[]`, `skipped[]` ou aprovação limpa, retornando `markdown` e `reportJson`.

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `permit_report_check` | Executar verificações de fechamento e cronologia `PR-001`–`PR-007` em um registro de licenciamento | `file`, `material`, `rulesFile`, `only` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin, parâmetros da ferramenta, a tabela de 7 regras e exemplos de esquema. O plugin renderiza via cartões padrão do DSH sem painéis UI ou comandos slash extras.

## Configuração

Todas as 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser configuradas em `cordis.yml` / patches de perfil. Parâmetros por regra (vocabulário de decisão de `PR-004`, marcadores de aprovação de `PR-005`, campos obrigatórios de cabeçalho de `PR-006`) ficam em `rules/permit-report-check.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais de registro especificados pelo usuário (`writes: []`, `network: false`, `external: []`). Não faz requisições de rede, não chama modelos e não grava nada em disco.
- **Limite jurídico e de licenciamento**: Aponta apenas lacunas internas e divergências de datas no registro; não compara materiais obrigatórios com guias oficiais, não avalia legalidade de decisões nem determina atraso legal. Todas as decisões cabem a revisores humanos.
- **Omissão transparente**: `PR-004` (`values` vazio), `PR-003` (`dueAt` ausente) e `PR-007` (`permitType` ausente) aparecem explicitamente em `skipped`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Configurar vocabulários institucionais de decisão**: Copie `rules/permit-report-check.yaml`, preencha `values` para `PR-004` (e opcionalmente adicione `window` a `PR-006`), e carregue via `rulesFile`.
- **Execuções direcionadas**: Passe `only: ["PR-002", "PR-005"]` na chamada da ferramenta para focar em ordenação de datas e fechamento de número de certificado.

## Perguntas frequentes

**P: Se `dueAt` estiver em branco, `PR-003` calculará prazos a partir de `legalDays`?**
R: Não. Prazos legais dependem de dias úteis, prorrogações e exclusões legais; `PR-003` nunca lê `legalDays` e se reporta em `skipped` quando `dueAt` está vazio.

**P: E se dois processos paralelos compartilharem o mesmo `permitType`?**
R: `PR-007` sinaliza duplicatas para confirmação humana; diferencie processos paralelos na coluna de licença ou material em vez de excluir linhas válidas.

**P: Por que `PR-004` é omitida no exemplo padrão?**
R: A redação das decisões varia entre órgãos, então `PR-004` vem com `values` vazio até configuração.

## Ecossistema e interoperabilidade

`dsh-permit-report-check` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0) e complementa plugins de aprovação e conformidade de projetos como [dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check) e [dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
