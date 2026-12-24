# dsh-permit-report-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,445** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-permit-report-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-permit-report-check` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a ventanillas de licenciamiento administrativo y responsables de cumplimiento. Lee un registro de tramitación de permisos administrativos en JSON o YAML (encabezado de solicitante más una fila por solicitud) y evalúa las reglas `PR-001` a `PR-007` de `rules/permit-report-check.yaml` (`2026.1`), cubriendo seguimiento de entrega de materiales obligatorios listados, orden aceptación-antes-de-decisión, coherencia frente a fechas límite prometidas en el registro, vocabularios institucionales de decisión, números de certificado en aprobaciones, declaraciones de solicitante/asunto en el encabezado y detección de elementos de permiso duplicados.

> **Aviso sobre plazos legales y versión normativa**: Según la Ley de Licencias Administrativas de China, los plazos legales se cuentan en días hábiles (Artículo 82), pueden prorrogarse (Artículo 42) y excluyen audiencias, inspecciones y revisiones periciales (Artículo 45). Por ello, este complemento nunca codifica conteos de días legales: `PR-003` compara únicamente con la fecha prometida del propio registro (`dueAt`) e ignora `legalDays`. La verificación de referencia revisó el texto promulgado de 2003 sin la enmienda de 2019, por lo que todas las reglas se limitan a `warn` o `info`.

![dsh-permit-report-check tool card screenshot](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/PR-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Cierre de presentación y número de certificado (`PR-001`, `PR-005`)**: Verifica que cada fila con `requiredItems` registre `submittedItems` y que cada fila cuya decisión coincida con un marcador de aprobación incluya `certificateNo`.
- **Cronología de aceptación, decisión y plazo prometido (`PR-002`, `PR-003`)**: Confirma que `acceptedAt` no sea posterior a `decidedAt` (el mismo día se considera puntual) y que `decidedAt` esté entre `acceptedAt` y `dueAt` declarado; las fechas no analizables se marcan explícitamente.
- **Integridad de encabezado, unicidad y vocabularios de decisión (`PR-006`, `PR-007`, `PR-004`)**: Comprueba `applicant` y `matter` en el encabezado, detecta entradas `permitType` duplicadas (ignorando espacios) y admite vocabularios institucionales (`values`, vacío por defecto y enviado a `skipped`).
- **Normalización de 17 columnas con guarda de fallo rápido**: Normaliza encabezados chinos e ingleses en 17 campos canónicos y rechaza tablas no reconocidas en lugar de aprobar en silencio.
- **Sin conexión y sin efectos secundarios**: ESM puro sin llamadas a red, sin invocaciones a modelos y sin modificaciones a los registros fuente.

## Cómo funciona

![dsh-permit-report-check workflow diagram](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

El complemento registra una única herramienta, `permit_report_check`. Carga un registro JSON o YAML desde `file` o `material` en línea, normaliza encabezados en 17 campos canónicos, evalúa las 7 reglas de `rules/permit-report-check.yaml` y enruta cada regla hacia `issues[]`, `skipped[]` o aprobación limpia, devolviendo `markdown` y `reportJson`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `permit_report_check` | Ejecutar comprobaciones de cierre y cronología `PR-001`–`PR-007` sobre un registro de tramitación de permisos | `file`, `material`, `rulesFile`, `only` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves del complemento, parámetros de herramienta, la tabla de 7 reglas y ejemplos de esquema. El complemento se renderiza mediante tarjetas estándar de DSH sin paneles UI ni comandos de barra personalizados.

## Configuración

Las 5 claves del complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) pueden configurarse en `cordis.yml` / parches de perfil. Los parámetros por regla (vocabulario de decisión de `PR-004`, marcadores de aprobación de `PR-005`, campos obligatorios de encabezado de `PR-006`) residen en `rules/permit-report-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales de registro indicados por el usuario (`writes: []`, `network: false`, `external: []`). No realiza solicitudes de red, no llama a modelos y no escribe nada en disco.
- **Límite legal y de licenciamiento**: Señala solo brechas internas y desajustes de fechas en el registro; no compara materiales obligatorios con guías oficiales de servicio, no evalúa legalidad de decisiones ni determina retrasos legales. Todas las decisiones corresponden a revisores humanos.
- **Omisión transparente**: `PR-004` (`values` vacío), `PR-003` (`dueAt` ausente) y `PR-007` (`permitType` ausente) se informan explícitamente en `skipped`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Configurar vocabularios institucionales de decisión**: Copia `rules/permit-report-check.yaml`, rellena `values` para `PR-004` (y opcionalmente añade `window` a `PR-006`), luego cárgalo mediante `rulesFile`.
- **Ejecuciones dirigidas**: Pasa `only: ["PR-002", "PR-005"]` al invocar la herramienta para centrarte en el orden de fechas y el cierre de número de certificado.

## Preguntas frecuentes

**P: Si `dueAt` está vacío, ¿`PR-003` calculará plazos a partir de `legalDays`?**
R: No. Los plazos legales dependen de días hábiles, prórrogas y exclusiones legales; `PR-003` nunca lee `legalDays` y se registra en `skipped` cuando `dueAt` está vacío.

**P: ¿Qué ocurre si dos solicitudes paralelas de permiso comparten el mismo `permitType`?**
R: `PR-007` señala los duplicados para confirmación humana; diferencia los trámites paralelos en la columna de permiso o material en lugar de eliminar filas válidas.

**P: ¿Por qué `PR-004` se omite en el ejemplo predeterminado?**
R: La redacción de decisiones varía entre agencias, por lo que `PR-004` viene con una lista `values` vacía hasta configurarse.

## Ecosistema e interoperabilidad

`dsh-permit-report-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y complementa complementos de aprobación y cumplimiento de proyectos como [dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check) y [dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
