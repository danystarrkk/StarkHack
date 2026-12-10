# Candidatos que NO se tocaron (tu criterio)

Cosas detectadas en la auditoría que quedan afuera de este cierre porque
borrarlas es potestad tuya (git, ramas, historial) o son decisión de producto:

1. **Rama `feat/frontend-redesign`** — rediseño cancelado y revertido (trabajo
   archivado ahí a propósito, según la decisión previa). Borrarla sería perder
   ese archivo histórico: `git branch -D feat/frontend-redesign` (solo si
   confirmás que ya no querés ese respaldo).

2. **Aviso de build "chunk >500 kB"** — se mitiga en este mismo cierre con
   vendor chunks en `vite.config.ts` (T7), sin lazy loading ni cambios de UI.
   Si preferís code-splitting por rutas (React.lazy), eso sí toca UX de carga
   y requiere decidir un fallback visual — decisión de producto, no se hace
   sin vos.

3. **Prefijos `-o-object-fit` perdidos al quitar autoprefixer** — solo
   afectan a Opera Presto (≤2013). Si querés conservarlos, se revierte la
   remoción de `autoprefixer` (ver `../removed-config/postcss-autoprefixer.md`).
