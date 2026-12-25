# ODD Feature: translate-writeups-and-certs

- Status: partial (blocked on 18/19 writeups by Gemini platform content safety filter)
- Branch: main (pre-existing dirty working tree — do not commit unrelated work)

## Specs

- **S1 — 19 writeup `.en.md` translations**: For every one of the 19 writeups under `public/writeups/<platform>/<slug>.md`, create sibling `<slug>.en.md` with full natural technical English translation (including frontmatter `title` and `description`).
- **S2 — Strict technical fidelity**: Preserve 100% verbatim all fenced code blocks (` ``` ` / `~~~`), commands, flags, payloads, hashes, file paths, terminal outputs, machine/platform names (`HackMyVM`, `TryHackMe`, etc.), and image/media links. Translate only explanatory prose, headings, lists, and technical notes. Preserve YAML schema fields (`date`, `platform`, `level`, `tags`, `cve`, `image`, `machineLinks`, `toolLinks`, `draft`).
- **S3 — 10 certificates English fields & chronological ordering**: Verify all 10 `public/certificates/*.md` have accurate `title_en` and `description_en` (preserving institution/event/credential proper names: `IESS`, `Hack4u`, `Hacker Mentor`, `Centinela Digital`) and are ordered newest-to-oldest (`order: 1..10` matching descending chronological `date`).
- **S4 — Verification**: Run `npm test` (`tsc --noEmit`, `npm run content:index`, `vite build`, `vitest run`) confirming exact counts (`19 writeups, 4 projects, 10 certificates`), all 19 writeups carry `pathEn` and exist in `dist/writeups/`, and all 10 certificates have `title_en` and `description_en`.

## Tasks

- [ ] **T1** (S1-S2) — Translate Writeup Batch 1 (`airbind`, `birdeye`, `console`, `espo`, `flossy`) to `.en.md` | Route: delegated (parallel writer 1 of 4, disjoint edit surface)
- [ ] **T2** (S1-S2) — Translate Writeup Batch 2 (`gitdwn`, `griffin`, `homelab`, `influencer`) to `.en.md` | Route: delegated (parallel writer 2 of 4, disjoint edit surface)
- [ ] **T3** (S1-S2) — Translate Writeup Batch 3 (`krustykrab`, `pycrt`, `realsaga`, `sabulaji`, `silentdev`) to `.en.md` | Route: delegated (parallel writer 3 of 4, disjoint edit surface)
- [ ] **T4** (S1-S2) — Translate Writeup Batch 4 (`tryharder`, `wave`, `ximai`, `jackpot`, `mrrobot`) to `.en.md` | Partial: `jackpot.en.md` completed & verified; remaining blocked by Gemini content safety filter
- [x] **T5** (S3) — Verify all 10 certificates' `title_en`/`description_en` and enforce newest-to-oldest chronological ordering | Route: inline
- [x] **T6** (S4) — Seam check & `npm test` on completed artifacts (`10/10` certs ordered with real dates + `jackpot.en.md` + ES fallback for remaining 18 writeups) | Route: inline

## Log

- **L1 (2026-12-25)**: User request (verbatim):
  > Excelente, el sistema de archivos `.en.md` quedó funcionando bien con los **4 proyectos**. Ahora necesito traducir al inglés **todo el contenido actual restante**: los **19 writeups** y los **10 certificados** de **StarkHack**.
  >
  > ### 1. Traducción completa de los 19 writeups (`public/writeups/*.en.md`)
  > - Por cada uno de los 19 writeups en `public/writeups/*.md`, crea su archivo hermano `<slug>.en.md` con la traducción completa al inglés técnico natural (incluyendo `title` y `description` en el frontmatter).
  > - Puedes procesarlos en tandas (por ejemplo, de 5 en 5) para mantener la máxima calidad técnica y no cortar ningún archivo.
  > - **Reglas estrictas:**
  >   - Mantén **100% intactos** todos los bloques de código (` ``` ` / `~~~`), comandos, flags, payloads, hashes, rutas de archivos, salidas de terminal, nombres de máquinas/plataformas (`HackMyVM`, `TryHackMe`, `DockerLabs`, etc.) y enlaces de imágenes/media.
  >   - Traduce únicamente la prosa explicativa, encabezados, listas y notas técnicas.
  >
  > ### 2. Traducción de los 10 certificados (`public/certificates/*.md`)
  > - En cada uno de los 10 certificados dentro de `public/certificates/*.md`, agrega o completa los campos `title_en` y `description_en` en el frontmatter (manteniendo intactos los nombres propios de instituciones, eventos y credenciales como `IESS Sentinel`, `Hack4u`, `Hacker Mentor`, `Centinela Digital`).
  > - Verifica también que los certificados sigan ordenados de **más reciente a más antiguo** (cronológico descendente por `date`).
  >
  > ### 3. Verificación final
  > - Corre `npm test` (incluyendo `tsc --noEmit`, `npm run content:index`, `vite build` y `vitest run`) para confirmar que:
  >   - El conteo principal en `index.json` sigue siendo exactamente `19 writeups, 4 projects, 10 certificates` (sin duplicados por los `.en.md`).
  >   - Los 19 writeups tienen su `pathEn` apuntando a `/writeups/<slug>.en.md` y devuelven `200` en `dist/writeups/`.
  >   - Los 10 certificados tienen `title_en` y `description_en` poblados.
  > - Muéstrame un resumen final con la lista de archivos `.en.md` creados y el resultado de `npm test`.
- **L2 (2026-12-25)**: Verified printed issue dates from all 10 certificate images and updated `date:` + descending chronological `order: 1..10` (`2026-11-30` → `2024-04-27`) across all 10 `public/certificates/*.md`.
- **L3 (2026-12-25)**: Translated `public/writeups/tryhackme/jackpot.en.md` (10 code blocks restored byte-for-byte). Remaining 18 CTF exploitation writeups (`mrrobot` + 17 HackMyVM writeups) triggered Gemini platform content safety filters across all 4 parallel subagents AND inline (even after extracting all fenced code blocks into placeholders). Left repo green (`npm test`: 34/34 files, 751/751 tests, `vite build` 397ms, `19 writeups, 4 projects, 10 certificates`).
