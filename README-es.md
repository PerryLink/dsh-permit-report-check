# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-permit-report-check` es un plugin local, sin conexión y de solo lectura para DeepSeek Harness (DSH), dirigido a ventanillas de licencias administrativas y responsables de cumplimiento. Lee registros de tramitación de permisos en JSON o YAML y evalúa las reglas `PR-001`–`PR-007` de `rules/permit-report-check.yaml` (`2026.1`): registro de entrega de documentos exigidos, orden entre aceptación y resolución, coherencia con la fecha comprometida (`dueAt`), vocabulario institucional de resoluciones, número de certificado en aprobaciones, encabezado de solicitante/asunto y detección de trámites duplicados.

> **Aviso sobre plazos legales y versión normativa**: Según la Ley de Licencias Administrativas de la RPC, los plazos legales se cuentan en días hábiles (art. 82), admiten prórroga (art. 42) y excluyen audiencias, inspecciones y peritajes (art. 45). Por ello el plugin nunca codifica días legales: `PR-003` solo compara con la fecha comprometida del registro (`dueAt`) y no lee `legalDays`. La verificación se basó en el texto promulgado en 2003 (sin la enmienda de 2019), por lo que todas las reglas están acotadas a `warn` o `info`.

![Captura de tarjeta de herramienta dsh-permit-report-check](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DSH:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Ejecuta en chat la muestra incluida (`samples/quickstart/input/PR-001-unsafe.json`):

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. Para reproducir el resultado esperado sin conexión desde el repositorio:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (salida completa en `samples/quickstart/expected/result.json`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Cierre de entregas y número de certificado (`PR-001`, `PR-005`)**: Verifica que toda fila con `requiredItems` registre `submittedItems` y que las aprobaciones incluyan `certificateNo`.
- **Cronología de aceptación, resolución y fecha comprometida (`PR-002`, `PR-003`)**: Comprueba `acceptedAt <= decidedAt` y que `decidedAt` se sitúe entre `acceptedAt` y `dueAt`; las fechas inválidas se reportan aparte.
- **Encabezado, unicidad y vocabulario de resolución (`PR-006`, `PR-007`, `PR-004`)**: Comprueba `applicant` y `matter` en encabezado, detecta `permitType` duplicados y soporta vocabularios configurables `values` (vacío por defecto → `skipped`).
- **Normalización a 17 columnas con rechazo seguro**: Mapea encabezados chinos e ingleses a 17 campos canónicos y rechaza tablas no reconocidas.
- **Sin conexión y sin efectos secundarios**: ESM puro, sin red, sin llamadas a modelos y sin modificar archivos fuente.

## Cómo funciona

![Diagrama de flujo de dsh-permit-report-check](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

Registra una única herramienta, `permit_report_check`, carga un registro JSON/YAML desde `file` o `material`, normaliza 17 campos canónicos, ejecuta 7 reglas y devuelve `issues[]`, `skipped[]`, `markdown` y `reportJson`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
|---|---|---|
| `permit_report_check` | Ejecuta `PR-001`–`PR-007` sobre un registro de licencias administrativas | `file`, `material`, `rulesFile`, `only` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves, parámetros y reglas. Se muestra en tarjetas estándar de DSH sin paneles ni comandos slash propios.

## Configuración

Las 5 claves del plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se ajustan en `cordis.yml` / profile patch; los parámetros por regla viven en `rules/permit-report-check.yaml`. Detalles completos en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Solo lee el registro local indicado (`writes: []`, `network: false`, `external: []`).
- **Límite legal y de aprobación**: Solo señala huecos internos e inconsistencias de fechas; no evalúa la legalidad de la resolución ni el retraso estatutario.
- **Omisiones transparentes**: `PR-004` (`values` vacío), `PR-003` (sin `dueAt`) y `PR-007` (sin `permitType`) se registran explícitamente en `skipped`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Entorno**: Ejecución local totalmente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Vocabulario institucional**: Copia `rules/permit-report-check.yaml`, rellena `values` en `PR-004` (y opcionalmente añade `window` a `PR-006`) y cárgalo con `rulesFile`.
- **Ejecución selectiva**: Pasa `only: ["PR-002", "PR-005"]` para auditar solo fechas y números de certificado.

## FAQ

**P: Si `dueAt` está vacío, ¿`PR-003` calcula el vencimiento con `legalDays`?**
R: No. Los plazos legales dependen de días hábiles y exclusiones; `PR-003` nunca lee `legalDays` y pasa a `skipped`.

**P: ¿Qué pasa si dos trámites paralelos comparten `permitType`?**
R: `PR-007` marca posibles duplicados para revisión humana; diferencia ambos trámites en la columna correspondiente.

**P: ¿Por qué `PR-004` aparece en `skipped` en la muestra predeterminada?**
R: La terminología varía entre organismos, por lo que `values` viene vacío hasta configurarse.

## Ecosistema e interoperabilidad

Parte de la familia de plugins DeepSeek Harness de PerryLink, combinable con `dsh-eia-guide-check` y `dsh-pipeline-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).
