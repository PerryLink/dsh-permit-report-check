# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-permit-report-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour les guichets d'autorisations administratives et les équipes conformité. Il lit un registre JSON ou YAML de traitement des permis et évalue les règles `PR-001`–`PR-007` de `rules/permit-report-check.yaml` (`2026.1`) : suivi des pièces déposées, chronologie réception/décision, cohérence avec la date promise (`dueAt`), vocabulaire institutionnel des décisions, numéro de certificat en cas d'approbation, en-tête demandeur/objet et détection des doublons.

> **Avis sur les délais légaux et la version du texte** : Selon la loi sur les licences administratives de la RPC, les délais légaux sont calculés en jours ouvrés (art. 82), peuvent être prolongés (art. 42) et excluent auditions, inspections et expertises (art. 45). Le plugin ne code donc aucun nombre de jours légal : `PR-003` compare uniquement à `dueAt` et ignore `legalDays`. La vérification porte sur le texte promulgué en 2003 (sans l'amendement de 2019), et toutes les règles sont plafonnées à `warn` ou `info`.

![Capture de la carte outil dsh-permit-report-check](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Exécutez dans le chat l'exemple inclus (`samples/quickstart/input/PR-001-unsafe.json`) :

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. Pour reproduire hors ligne depuis le dépôt local :

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Résumé attendu : `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (sortie complète dans `samples/quickstart/expected/result.json`).

![Capture démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Clôture des pièces et numéros de certificat (`PR-001`, `PR-005`)** : Vérifie `submittedItems` pour chaque ligne avec `requiredItems` et exige `certificateNo` sur les décisions approuvées.
- **Chronologie réception, décision et délai promis (`PR-002`, `PR-003`)** : Vérifie `acceptedAt <= decidedAt` et `decidedAt` compris entre `acceptedAt` et `dueAt`, tout en signalant les dates illisibles.
- **En-tête, unicité et vocabulaire (`PR-006`, `PR-007`, `PR-004`)** : Vérifie `applicant`/`matter`, détecte les doublons de `permitType` et supporte un vocabulaire configurable `values` (vide par défaut → `skipped`).
- **Normalisation sur 17 colonnes avec rejet sûr** : Mappe les en-têtes chinois/anglais vers 17 champs canoniques et rejette les tableaux non reconnus.
- **Hors ligne et sans effet de bord** : ESM pur, sans réseau, sans appel modèle et sans modification des fichiers source.

## Fonctionnement

![Diagramme de flux de dsh-permit-report-check](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

Le plugin enregistre un outil unique, `permit_report_check`, charge un registre JSON/YAML via `file` ou `material`, normalise 17 champs canoniques, applique 7 règles et retourne `issues[]`, `skipped[]`, `markdown` et `reportJson`.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
|---|---|---|
| `permit_report_check` | Exécute `PR-001`–`PR-007` sur un registre d'autorisations administratives | `file`, `material`, `rulesFile`, `only` |

Voir [docs/configuration.md](docs/configuration.md) pour toutes les clés, paramètres et règles. Affichage direct dans la carte outil DSH standard.

## Configuration

Les 5 clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configurent dans `cordis.yml` / profile patch ; les paramètres par règle résident dans `rules/permit-report-check.yaml`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lecture seule du fichier local spécifié (`writes: []`, `network: false`, `external: []`).
- **Périmètre juridique** : Signale uniquement les lacunes internes et incohérences de dates ; ne juge pas la légalité de la décision ni un retard statutaire.
- **Ignorés transparents** : `PR-004` (`values` vide), `PR-003` (sans `dueAt`) et `PR-007` (sans `permitType`) sont explicitement consignés dans `skipped`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : 100 % locale hors ligne sous Windows, macOS et Linux

## Extensions et usage avancé

- **Vocabulaire institutionnel** : Copiez `rules/permit-report-check.yaml`, renseignez `values` pour `PR-004` (et `window` pour `PR-006` si besoin) puis chargez via `rulesFile`.
- **Contrôle ciblé** : Passez `only: ["PR-002", "PR-005"]` pour contrôler uniquement les dates et numéros de certificat.

## FAQ

**Q : Si `dueAt` est vide, `PR-003` calcule-t-il le délai via `legalDays` ?**
R : Non. `PR-003` ne lit jamais `legalDays` et passe dans `skipped` lorsque `dueAt` est vide.

**Q : Que faire si deux demandes parallèles partagent le même `permitType` ?**
R : `PR-007` signale les doublons pour vérification humaine ; distinguez les deux lignes dans la colonne appropriée.

**Q : Pourquoi `PR-004` est-elle dans `skipped` avec l'exemple par défaut ?**
R : Les formulations varient selon les administrations ; `values` est vide par défaut jusqu'à configuration.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness de PerryLink, combinable avec `dsh-eia-guide-check` et `dsh-pipeline-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md). Licence [Apache-2.0](LICENSE).
