# repo-health-fixes — Cierre de hallazgos de la auditoría de salud del repo

Arreglo de las 6 inconsistencias + hallazgos menores detectados en la auditoría de
salud de StarkHack, con protocolo de "papelera" (`attic/`) para todo lo removido:
nada se destruye, el usuario elimina `attic/` a mano.

## Specs

- S1 — CI: gate de frescura de `public/index.json` (índice generado pero trackeado; `prebuild` regenera y oculta el desfase). Fix: en CI, regenerar y fallar con `git diff --exit-code -- public/index.json` si la copia commiteada no coincide. Además, CI debe correr en todas las ramas, no solo `main` ("CI solo en main — las ramas activas no tienen verificación hasta el PR").
- S2 — Gate local = gate de CI: "`npm test` no corre `typecheck`, pero CI sí. Verde local puede fallar en CI." Fix: `npm test` incluye `typecheck`. Actualizar el pin en `tests/package-scripts.test.ts`.
- S3 — Identidad del paquete: `"name": "deep-nord-security-directory"` vs "StarkHack" en README/SECURITY/LICENSE. Fix: renombrar a `starkhack` en `package.json` + `package-lock.json`.
- S4 — Documentación de estructura: (a) "Doble `lib/` sin documentar — `lib/` raíz (8 módulos, pipeline) y `src/lib/` (13, modelos de UI) conviven; el árbol del README solo describe uno"; (b) "README omite `types.ts` (raíz) y `src/types/` — ambos en uso por código y tests".
- S5 — Config muerta (hallazgos menores): glob `scripts/**/*.{ts,tsx}` que nunca matchea los `.js` reales; `darkMode: "class"` sin ningún `dark:`; `experimentalDecorators` sin decoradores; alias `@` sin ningún uso; `autoprefixer` redundante con Tailwind 4. Regla: cada remoción va verificada por evidencia (diff de build/css idéntico) y su contenido original se guarda en `attic/`; lo que no pueda probarse inocuo NO se remueve y queda documentado.
- S6 — Menores restantes: `.gitignore` no cubre `.atl/` ni `.codegraph/`; `scripts/generate-index.js` escribe `index.json` sin newline final; pin exacto de `js-yaml 5.4.3` asimétrico → se mantiene y se documenta (determinismo del pipeline).
- S7 — Build: "un chunk >500 kB, candidato a code-splitting". Fix: separar vendor chunks por config (sin lazy loading ni cambios de UI/behavior).
- S8 — Protocolo de eliminación (verbatim del usuario): "solucionemos todo porfa y si tenemos que eliminar vamos a crear una carpeta en especifico como no lo puedes hacer simplemente tendremos esa carpeta para eliminar lo que no sirve, duplicados cosas que ni al caso lo pones alli y yo hago ese trabajo." → carpeta `attic/`: todo lo removido queda ahí; el usuario la revisa y la borra. Nunca `git rm` ni borrado definitivo.
- S9 — Verificación: suite completa verde (31 archivos/772 tests), typecheck verde, build sin warning de chunk, diff de dist sin cambios no pedidos en las remociones de config, verificador independiente (Risk: item 5/6) y Risk line por commit.

## Tasks

- T1 (S1) — ci.yml: gate de frescura de index.json + triggers en todas las ramas. Ruta: inline. Commit 05ebe64 (Risk: item 5).
- T2 (S2) — `npm test` con typecheck + actualizar pin de `tests/package-scripts.test.ts`. Ruta: inline. Commit 717fce4.
- T3 (S3) — rename `deep-nord-security-directory` → `starkhack` (package.json + lock). Ruta: inline. Commit c0ca9bd.
- T4 (S4) — README: `lib/` vs `src/lib/`, `types.ts`, `src/types/`. Ruta: inline. Commit 286f77e.
- T5 (S5) — config muerta con verificación diferencial → `attic/`. Ruta: inline. Commit 8b49607 (Risk: item 6).
- T6 (S6) — `.gitignore`, newline final de index.json, doc del pin de js-yaml. Ruta: inline. Commit 5df46e8.
- T7 (S7) — vendor chunks en vite.config (rolldown `codeSplitting.groups`). Ruta: inline. Commit 6715e98 (Risk: item 6).
- T8 (S9) — verificación completa. Ruta: inline. Commit pendiente (este documento).
- T9 (S9) — RDD review (entry rule) + cierre. Ruta: inline. Commit pendiente.

## Log

- L1 (2026-12-10, verbatim): "verifica que el repo se encuentre correcto, reporta los errores y dame reportes sobre el mismo." → Auditoría ejecutada: 0 errores funcionales; suite 31/772 verde; 6 inconsistencias + 8 hallazgos menores reportados.
- L2 (2026-12-10, verbatim): "solucionemos todo porfa y si tenemos que eliminar vamos a crear una carpeta en especifico como no lo puedes hacer simplemente tendremos esa carpeta para eliminar lo que no sirve, duplicados cosas que ni al caso lo pones alli y yo hago ese trabajo." → Alcance: arreglar todo lo reportado; carpeta `attic/` como papelera de revisión del usuario.
- L3 (2026-12-10, evidencia T8): suite completa 775/775 verde (772 previos + 3 de `tests/ci-gate.test.ts`); typecheck verde; build sin aviso de chunk (react 312 kB / app 187 kB / vendor 54 kB); smoke test de la SPA servida con chunks renderizando. Verificación diferencial de T5: JS byte-idéntico, CSS −42 bytes exactamente los dos prefijos `-o-object-fit` (Opera Presto). Checks inline finales: 0 borrados en el rango, 0 `deep-nord` residual, 0 imports `@/`, índice al día, ci.yml YAML válido. **Verificador independiente (gentle-ai-verify) NO disponible**: admisión rechazada por formato de declaración de riesgo del launch; sin relanzar, verificación inline según la instrucción de la admisión.
- L4 (2026-12-10, slice boundary): 913 authored changed lines en 14 commits de `chore/quality-gaps` desde `origin/main` (esta tarea: ~183 líneas + doc en 8 commits, 05ebe64..HEAD). Por encima del slice de ~400: registrar y elegir la forma de entrega al publicar (decisión del usuario).
