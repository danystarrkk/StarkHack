# quality-gaps — Cierre de brechas de calidad del repo

Portfolio StarkHack: cerrar las 5 brechas priorizadas del análisis (docs, CI, fixes de datos, scripts npm, limpieza de UI).
Rama: `chore/quality-gaps`. Artefactos técnicos en inglés salvo docs de cara al repo, en español por convención del proyecto.

## Specs

- S1: "README + LICENSE + SECURITY.md" — documentación frontal del repo. LICENSE = decisión del usuario: "Sin licencia (todos los derechos reservados)" (aviso explícito de derechos reservados, sin licencia permisiva). README en español: qué es el sitio, estructura del repo, pipeline de contenido, comandos npm, sección de licencia. SECURITY.md con el contacto publicado en `src/components/AboutScreen.tsx`.
- S2: "CI con gate completo" — "Un workflow con `npm ci && tsc --noEmit && npm test` cerraría esto." GitHub Actions en `.github/workflows/ci.yml` para push y pull_request sobre main.
- S3: "arreglar el casing del detalle de writeup + normalizar `categories`" — (a) una URL con casing distinto al real debe servir el contenido: resolver el documento por el `path` canónico de la entrada del índice ya matcheada case-insensitively; preservar: casing exacto sigue funcionando, slug inexistente = estado "missing" honesto, fallo de infraestructura = error honesto; (b) `categories` normalizado a `string[]` (string → [string]) en el generador, fix del frontmatter de `public/writeups/tryhackme/jackpot.md`, y regeneración de `public/index.json`.
- S4: "registrar los CLIs como scripts npm + `prebuild` de `generate-index`" — scripts `content:add`, `content:edit`, `content:index`, `content:registry`, `typecheck`; `prebuild` ejecuta `content:index` antes de cada build.
- S5: "limpiar los renders muertos de `difficulty` y los textos stale" — quitar los chips/renders del campo de plantilla `difficulty` (nunca poblado por el pipeline; la dificultad real es `level`) en writeupView/NewsWriteups/WriteupPage, y actualizar el texto stale de `ContenidoPendiente` en detailRoutes (dice "viewer no conectado al markdown" cuando ya está conectado).

## Tasks

- T1 (S1) — Docs: README.md + LICENSE (all-rights-reserved) + SECURITY.md. Ruta: worker writer. Commit: b767df1.
- T2 (S2) — CI: `.github/workflows/ci.yml` (npm ci + npx tsc --noEmit + npm test). Ruta: inline. Commit: 396e5f9.
- T3 (S3) — Fix casing del detalle de writeup + normalizar categories (+ tests + regenerar índice). Ruta: worker writer. Commit: 19a9af8.
- T4 (S4) — package.json: scripts content:* + typecheck + prebuild (+ pin de test). Ruta: inline. Commit: 381d299.
- T5 (S5) — Limpieza de renders `difficulty` + texto stale (+ actualizar pins de tests). Ruta: inline. Commit: 37488cf (detailRoutes.tsx compartido con T3 separado por hunks vía blob intermedio).
- T6 — Verificación: suite completa en verde + `gentle-ai-verify` para toda unidad cuya línea de Risk nombre un item.
- T7 — Cierre: commits por unidad en `chore/quality-gaps`, review native RDD si el switch está activo, reporte final.

## Log

- L1 (solicitud original, análisis): "vamos analisa todo este proyecto como es como esta como funciona analizalo de cabo arrabo que tiene que no tiene y cuando aprendas todo sobre el mismo lo reportas"
- L2 (aprobación del plan): "vamos con el orden sugerido con los 5 puntos que planteaste ahora solucionar."
- L3 (decisión de licencia por UI): "Sin licencia (todos los derechos reservados)".
- L4 (decisiones técnicas): README/SECURITY.md en español por convención del repo; LICENSE con aviso legal en inglés. Scripts npm nuevos: `content:add`, `content:edit`, `content:index`, `content:registry`, `typecheck`; `prebuild` → `content:index`. CI: GitHub Actions sobre push/PR a main, gate `npm ci && npx tsc --noEmit && npm test`.
- L5 (decisión contextual): identidad de git del repo configurada como `stark <danystarrkk@gmail.com>` (autor dominante del historial, 160 commits) — el clon fresco no tenía identidad.
- L6 (evidencia T6): suite 31 archivos / 772 tests en verde; differential check del generador (código base vs nuevo, mismo corpus): stdout, stderr y exit idénticos, única diferencia del índice = categories de jackpot; `gentle-ai-verify`: pass-with-notes (advisory de simetría en coerce de arrays ya corregida en 19a9af8; manejo escalar de categories en ingest/edit preexistente, fuera de alcance).
- L7 (slice boundary): 663 líneas autoras en 5 commits (b767df1..19a9af8) — supera el rango ~400 por la prosa de docs; registrado como un solo slice de entrega. Forma de entrega al publicar (PR único vs encadenado) queda en manos del usuario.
- L8 (review nativo RDD): el linaje del slice completo (review-acc119852281b15b) se abandonó por decisión del usuario (operator_disposition) tras el timeout del reviewer en el prompt de ~70 KB; el review se dividió en 5 candidatos contiguos y quedó: R1 docs APROBADO (review-41031fd36099b324), R2 CI+scripts APROBADO (review-415fb5efca2a61f2), R3 UI APROBADO (review-ed98150fb841709c), R4 contenido APROBADO (review-17d1630b274ae64f), R5 doc ODD riesgo passive → not-due (structural readback OK). Advisories no bloqueantes registrados como trabajo posterior (sin transición de corrección): R2-local-email (canal .local no enrutable en SECURITY.md), R3-ScriptTargetsUnasserted, R3-TypecheckDuplication, R3-cwd-relative-probe, R3/R4-url-casing-metadata (identidad mixta doc/entry en URLs con casing distinto), R4-serialization (latencia serial index→doc).
