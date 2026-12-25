# ODD Feature: i18n-and-certs-unification

- Status: done
- Branch: main (pre-existing dirty working tree — do not commit unrelated work)

## Specs

- **S1 — Unified certificate groups (`lib/content-kinds.js`, `src/lib/certificationsModel.ts`, `src/types/index.ts`, `lib/registry.js`)**: Unify all certificate categories into exactly 3 stable categories:
  - `certificaciones` → **Certificaciones** (EN: **Certifications**) — exámenes y credenciales técnicas oficiales.
  - `formacion` → **Formación / Cursos** (EN: **Training / Courses**) — cursos completados, bootcamps y talleres.
  - `eventos` → **Eventos y Competencias** (EN: **Events & Competitions**) — CTFs, hackathons y congresos.
- **S2 — Existing certificates migration**: Update all 8 existing `public/certificates/*.md` so none remain in legacy/duplicate groups (`hack4u`/`hacker-mentor` → `formacion`; `centinela_digital` `ctf` → `eventos`).
- **S3 — Registry & test alignment**: Update `lib/registry.js` and all affected tests (`taxonomy`, `content-kinds`, `content-kinds-api`, `certifications-model`, `generate-index`, `sync`, `registry*`, `add-content`, `content-edit`, `content-ingest`, `edit-content`, `ui-content-adapter`) so the 3-group contract is enforced everywhere.
- **S4 — IESS Sentinel / Hackatón Código Confianza 2026 media**: Convert both PDFs in `~/Descargas` (`041-daniel-estrella-signed-signed-signed.pdf` Participación and `072-daniel-estrella-signed-signed-signed.pdf` Finalista) into optimized `.webp` (`cover.webp` + `hires.webp`) matching existing certificate media conventions.
- **S5 — IESS certificates entries**: Register both certificates under `group: eventos` (`order: 9` and `order: 10`), including official titles, issuer (`IESS`), tags from `CERTIFICATE_TAGS`, and optional `title_en` / `description_en`.
- **S6 — Static ES/EN i18n dictionaries & persistence**: Extract static `src/locales/es.json` and `src/locales/en.json` wired to existing `I18nContext` (`src/app/i18n.tsx`) with `localStorage` persistence and `ES` default, keeping the existing header dropdown (`Español (ES)` / `English (EN)`) design and dark matte palette untouched.
- **S7 — Complete UI translation**: Close all remaining hardcoded ES UI strings: navigation, search placeholder (`Buscar...` / `Search...`), counters (`19 publicados · 2 plataformas` / `19 published · 2 platforms`), category filters (projects + unified 3 certificate categories), buttons (`Ver proyecto →` / `View project →`), About section, SearchModal, MainframeTerminalModal, and adjacent navigation aria-labels.
- **S8 — Project template headings translation**: Translate the 5 project template headings when `lang === 'en'` (`Objetivo` / `Objective`, `Problema` / `Problem`, `Resolución` / `Resolution`, `Conocimientos aplicados` / `Skills applied`, `Resultado` / `Result`) in both body and TOC, without modifying or translating code blocks, commands, or proper tool names.
- **S9 — Optional frontmatter English fields with ES fallback**: Support optional `title_en` and `description_en` in project and certificate frontmatter (propagating through `types.ts`, `public/index.json`, `contentAdapter.ts`, and views/modals/search), with automatic fallback to Spanish when absent.
- **S10 — Verification**: Confirm instant `ES` ⇄ `EN` switching + `localStorage` persistence, 3 unified certificate filters + both IESS WebP certificates, `npm run build` / `npm test` green for Netlify, and independent read-only verification for the `CERTIFICATE_GROUPS` contract change (High Risk item 3).

## Tasks

- [x] **T1** (S1-S3) — Unify certificate categories to `certificaciones`, `formacion`, `eventos` across schema, model, registry, existing `.md` certs, and tests | Route: inline | Commit: uncommitted (dirty main)
- [x] **T2** (S4-S5) — Convert both IESS PDFs to optimized WebP (`cover.webp` + `hires.webp`) and add both certificate `.md` entries under `group: eventos` | Route: inline | Commit: uncommitted (dirty main)
- [x] **T3** (S6-S9) — Extract static `es.json`/`en.json`, close all hardcoded ES UI gaps, add project heading EN translation (safe around code blocks), and add optional `title_en`/`description_en` frontmatter support with ES fallback + unit tests | Route: inline | Commit: uncommitted (dirty main)
- [x] **T4** (S10) — Regenerate `public/index.json`, run full `npm test` (`typecheck` + `build` + Vitest), and run independent read-only verifier for High Risk item 3 | Route: inline + independent verifier | Commit: uncommitted (dirty main)

## Log

- **L1 (2026-12-25)**: User request (verbatim):
  > Necesito implementar dos mejoras en mi portafolio **StarkHack** (React + TypeScript, desplegado en **Netlify**):
  >
  > ### 1. Motor de idioma real ES / EN (i18n estático compatible con Netlify)
  > Implementa la opción estática con `LanguageContext` (o `react-i18next`) y diccionarios `es.json` / `en.json`, con persistencia en `localStorage` y español (`ES`) como idioma por defecto:
  > - Conecta el botón/dropdown de idioma existente en el header (`Español (ES)` / `English (EN)`) sin alterar su diseño ni la paleta dark matte.
  > - Traduce toda la interfaz: navegación, placeholder del buscador (`Buscar...` / `Search...`), contadores (`19 publicados · 2 plataformas` / `19 published · 2 platforms`), filtros de categorías, botones (`Ver proyecto →` / `View project →`), sección *Sobre mí* y encabezados de las plantillas de proyectos (`Objetivo` / `Objective`, `Problema` / `Problem`, `Resolución` / `Resolution`, `Conocimientos aplicados` / `Skills applied`, `Resultado` / `Result`).
  > - Añade soporte opcional en el frontmatter de proyectos y certificados para campos en inglés (`description_en`, `title_en`, etc.), haciendo fallback automático al español si no existe la traducción.
  > - No modifiques ni traduzcas bloques de código, comandos ni nombres propios de herramientas.
  >
  > ### 2. Agregar los 2 certificados de **IESS Sentinel** y unificar categorías
  > - Busca en `~/Descargas` los dos nuevos certificados de **IESS Sentinel**:
  >   1. Certificado de **Participación** en IESS Sentinel.
  >   2. Certificado de **Finalista** en IESS Sentinel.
  > - Conviértelos a formato `.webp` optimizado (igual que los certificados existentes) y muévelos a la carpeta de media correspondiente.
  > - Unifica todas las categorías actuales de la sección de certificados en exactamente estas 3 categorías estables (actualizando los certificados existentes para que ninguno quede en categorías viejas o duplicadas):
  >   - **`Certificaciones`** (exámenes y credenciales técnicas oficiales).
  >   - **`Formación / Cursos`** (cursos completados, bootcamps y talleres).
  >   - **`Eventos y Competencias`** (CTFs, hackathons y congresos — aquí van ambos nuevos de **IESS Sentinel**).
  > - Registra ambos certificados de **IESS Sentinel** dentro de **`Eventos y Competencias`**.
  >
  > ### 3. Verificación
  > - Confirma que el cambio `ES` ⇄ `EN` actualiza toda la UI al instante y se mantiene tras recargar la página.
  > - Confirma que los filtros de certificados muestren únicamente las 3 categorías unificadas y que ambos certificados de **IESS Sentinel** carguen correctamente en `.webp`.
  > - Ejecuta el build (`npm run build` o el script equivalente) para confirmar que compila sin errores para **Netlify** y muéstrame el resumen de archivos creados/modificados.
- **L2 (2026-12-25)**: Evidence from `~/Descargas` PDFs: `041-daniel-estrella-signed-signed-signed.pdf` is "CERTIFICADO DE PARTICIPACIÓN — Hackatón Código Confianza 2026 (IESS)" (Equipo ESPEThreat, Reto 3: "Inteligencia de amenazas", 18 horas, 26-27 Nov 2026, emitido 30 Nov 2026); `072-daniel-estrella-signed-signed-signed.pdf` is "CERTIFICADO DE FINALISTA — Hackatón Código Confianza 2026 (IESS)" (Foro Nacional Código Confianza, Reto 3: "Inteligencia de amenazas", 30 Nov 2026).
- **L3 (2026-12-25)**: Independent read-only verifier (`odd-verifier`) returned **PASS** on all 10 specs (S1–S10) with zero blockers: `tsc --noEmit` 0 errors, `npm run content:index` (19 writeups, 4 projects, 10 certificates: 7 `formacion`, 3 `eventos`, 0 `certificaciones`), `vite build` clean (377ms), `vitest run` 34/34 files (749/749 tests), 195/195 ES/EN leaf key parity, and both IESS WebP cover+hires pairs verified in `public/` and `dist/`.
