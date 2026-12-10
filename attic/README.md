# attic/ — papelera de revisión

Esta carpeta reúne todo lo **removido** del proyecto durante la tarea
`odd/tasks/repo-health-fixes.md` (cierre de la auditoría de salud del repo).
Nada se borró: el contenido original vive aquí para que lo revises.

**El trabajo de eliminación es tuyo:** cuando confirmes que no hace falta,
borrás esta carpeta completa (`rm -rf attic/`) y commiteás. Eso "cierra" las
remociones.

## Contenido

- `removed-config/` — fragmentos exactos removidos de archivos de config vivos,
  uno por archivo, con el motivo y la evidencia de que su remoción no cambia el
  comportamiento (build/CSS byte-idéntico).
- `candidates-not-removed/` — cosas que NO se tocaron y quedan a tu criterio
  (p. ej. ramas de git: `git` no se toca desde acá).

## Regla

El agente nunca ejecuta `git rm`, `rm` ni equivalentes sobre contenido del
repo: solo mueve/recopia hacia esta carpeta. Vos hacés el borrado final.
