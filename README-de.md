# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-permit-report-check` ist ein lokales Offline-Nur-Lese-Plugin für DeepSeek Harness (DSH) für Genehmigungsstellen und Compliance-Teams. Es liest Genehmigungsregister im JSON- oder YAML-Format und prüft `PR-001`–`PR-007` aus `rules/permit-report-check.yaml` (`2026.1`): Nachweis eingereichter Unterlagen, Reihenfolge von Annahme- und Entscheidungsdatum, Abgleich mit dem zugesagten Zieldatum (`dueAt`), behördenspezifisches Entscheidungsvokabular, Bescheid-/Zertifikatsnummern bei Genehmigungen, Kopfzeilenangaben sowie doppelte Anträge.

> **Hinweis zu gesetzlichen Fristen & Textfassung**: Nach dem chinesischen Verwaltungs­genehmigungsgesetz werden gesetzliche Fristen in Werktagen berechnet (Art. 82), können verlängert werden (Art. 42) und schließen Anhörungen, Prüfungen und Gutachten aus (Art. 45). Das Plugin hinterlegt daher keine gesetzlichen Tageszahlen: `PR-003` vergleicht nur mit `dueAt` und ignoriert `legalDays`. Die Prüfung stützt sich auf die Fassung von 2003 (ohne Änderung 2019); alle Regeln sind auf `warn` oder `info` gedeckelt.

![Screenshot der dsh-permit-report-check-Toolkarte](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PR-001-unsafe.json`) im Chat ausführen:

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. Offline-Reproduktion im lokalen Repository:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (Details in `samples/quickstart/expected/result.json`).

![Quickstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Unterlagen- und Bescheidnummern-Abschluss (`PR-001`, `PR-005`)**: Prüft `submittedItems` bei Zeilen mit `requiredItems` sowie `certificateNo` bei Genehmigungen.
- **Chronologie von Annahme, Entscheidung & Zieldatum (`PR-002`, `PR-003`)**: Prüft `acceptedAt <= decidedAt` sowie `decidedAt` zwischen `acceptedAt` und `dueAt` und meldet unlesbare Daten.
- **Kopfzeile, Eindeutigkeit & Vokabular (`PR-006`, `PR-007`, `PR-004`)**: Prüft `applicant`/`matter`, findet doppelte `permitType`-Einträge und unterstützt konfigurierbare `values` (standardmäßig leer → `skipped`).
- **17-Spalten-Normalisierung mit Fail-Fast**: Ordnet chinesische/englische Spalten 17 kanonischen Feldern zu und lehnt unbekannte Tabellen sicher ab.
- **Offline & nebenwirkungsfrei**: Reines ESM ohne Netzwerk, ohne Modellaufrufe und ohne Änderungen an Quelldateien.

## Funktionsweise

![dsh-permit-report-check Ablaufdiagramm](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

Das Plugin registriert ein einziges Tool `permit_report_check`, lädt ein JSON/YAML-Register aus `file` oder `material`, normalisiert 17 Spalten, wertet 7 Regeln aus und liefert `issues[]`, `skipped[]`, `markdown` sowie `reportJson`.

## Befehle, Tools & UI

| Tool | Zweck | Wichtige Parameter |
|---|---|---|
| `permit_report_check` | Prüft ein Genehmigungsregister mit `PR-001`–`PR-007` | `file`, `material`, `rulesFile`, `only` |

Alle Schlüssel, Parameter und Regeln stehen in [docs/configuration.md](docs/configuration.md). Die Ausgabe erfolgt direkt in der DSH-Toolkarte.

## Konfiguration

Alle 5 Plugin-Schlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profile-Patch konfigurieren; Regelparameter liegen in `rules/permit-report-check.yaml`. Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur die angegebene lokale Datei (`writes: []`, `network: false`, `external: []`).
- **Rechtliche Grenze**: Zeigt nur interne Registerlücken und Datumsabweichungen auf; bewertet weder Rechtmäßigkeit noch gesetzliche Verfristung.
- **Transparentes Überspringen**: `PR-004` (leere `values`), `PR-003` (fehlendes `dueAt`) und `PR-007` (fehlendes `permitType`) erscheinen ausdrücklich in `skipped`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig lokal und offline unter Windows, macOS und Linux

## Erweiterungen & fortgeschrittene Nutzung

- **Behördenvokabular pflegen**: `rules/permit-report-check.yaml` kopieren, `values` in `PR-004` (optional `window` in `PR-006`) ergänzen und über `rulesFile` laden.
- **Gezielte Regelprüfung**: `only: ["PR-002", "PR-005"]` übergeben, um nur Datumsfolge und Bescheidnummern zu prüfen.

## FAQ

**F: Berechnet `PR-003` bei leerem `dueAt` Fristen aus `legalDays`?**
A: Nein. `PR-003` liest `legalDays` nie aus und geht bei leerem `dueAt` in `skipped`.

**F: Was tun bei zwei parallelen Anträgen mit gleichem `permitType`?**
A: `PR-007` dient der menschlichen Prüfung; unterscheiden Sie parallele Vorgänge in der Gegenstandsspalte.

**F: Warum wird `PR-004` im Standardbeispiel übersprungen?**
A: Entscheidungsbegriffe unterscheiden sich je Behörde; `values` ist daher bis zur Konfiguration leer.

## Ökosystem & Interoperabilität

Teil der PerryLink DeepSeek-Harness-Plugin-Familie, kombinierbar mit `dsh-eia-guide-check` und `dsh-pipeline-check`. Gesamtübersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md). Lizenz: [Apache-2.0](LICENSE).
