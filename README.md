# StarkHack

Portfolio personal de ciberseguridad ofensiva: writeups de CTF (máquinas de
HackMyVM y TryHackMe), proyectos de tooling a medida y certificaciones. Es una
SPA estática con estética de terminal oscura, sin backend, sin cuentas y sin
datos de usuario.

**Regla de datos honestos:** la UI nunca inventa campos. Cada dato que se
muestra proviene del pipeline de contenido (markdown + frontmatter YAML →
`public/index.json`); si una fuente no existe, el sitio muestra el estado real
("pendiente", "missing", error) en lugar de fabricarlo.

## Stack

- **React 19 + TypeScript + Vite** — SPA estática (`src/`)
- **Tailwind CSS 4** — sistema visual de terminal/cyber
- **react-router 7** — rutas de directorio y detalle
- **Vitest** (entorno `node`) — suite de tests
- **Contenido** — archivos markdown con frontmatter YAML bajo `public/`

## Estructura del repositorio

```
src/            SPA (pantallas, rutas, adaptadores de contenido)
  lib/            Modelos y hooks de UI, propios de la SPA
                  (contentAdapter, *Model.ts, use*.ts, …)
  types/          Tipos de la SPA (kinds, vistas)
lib/            API de contenido compartida (runtime) + planificadores puros
                (taxonomy.js, content-kinds.js, frontmatter.js, …)
types.ts        Tipos compartidos entre pipeline, SPA y tests
scripts/        CLIs de contenido (add, edit, registry, generate-index)
public/         Contenido publicado:
  writeups/       writeups por plataforma (hackmyvm/, tryhackme/)
  projects/       proyectos de tooling
  certificates/   certificaciones
  ui/             assets de interfaz (covers por nivel, avatar, logos, favicon)
  index.json      índice generado (no editar a mano)
tests/          Suite de Vitest
odd/tasks/      Logs de desarrollo (specs y decisiones)
design/         Sistema de diseño y estudios visuales
attic/          Papelera de revisión: material removido a eliminar a mano
                (ver attic/README.md; el agente nunca borra)
```

## Primeros pasos

```bash
npm ci            # instalar dependencias exactas del lockfile
npm run dev       # servidor de desarrollo local
npm test          # build de producción + suite completa
npm run typecheck # verificación de tipos (tsc --noEmit)
```

## Pipeline de contenido

El contenido se escribe como markdown con frontmatter YAML y se publica con los
CLIs de `scripts/`:

1. **Escribe** el markdown con su frontmatter en `public/writeups/`,
   `public/projects/` o `public/certificates/`. Las imágenes van convertidas a
   **WebP** en el directorio `media/` del slug de cada documento
   (p. ej. `public/writeups/hackmyvm/<slug>/media/`).

2. **Ingesta** — `npm run content:add` (`scripts/add-content.js`):
   valida el frontmatter, normaliza campos, copia y convierte las imágenes
   referenciadas en el cuerpo (las no referenciadas nunca se copian) y escribe
   el documento final. Requiere TTY interactivo para resolver faltantes.

   ```bash
   npm run content:add -- writeup     <archivo.md> --images <dir> [--platform <p>] [--level <Easy|Medium|Hard>] [--dry-run]
   npm run content:add -- project     <archivo.md> --images <dir> [--cover <archivo>] [--group <g>] [--dry-run]
   npm run content:add -- certificate <archivo.md> --image <archivo> [--cover <archivo>] [--dry-run]
   ```

3. **Edición** — `npm run content:edit` (`scripts/edit-content.js`):
   inventaría los aspectos editables de un documento ya publicado (rename,
   move de plataforma, renumeración de imágenes) con plan previo y
   confirmación explícita. La identidad actual viene del disco; `--platform`
   es la plataforma destino al mover.

   ```bash
   npm run content:edit -- <writeup|project|certificate> <slug> [--platform <p>] [--dry-run]
   ```

4. **Registros cerrados** — `npm run content:registry`
   (`scripts/registry.js`): administra los vocabularios cerrados del sitio:
   tags, plataformas y grupos. Los tags y grupos se validan contra
   `lib/taxonomy.js` y `lib/content-kinds.js`, la fuente única de verdad; todo
   valor fuera de esos vocabularios es un error, no una advertencia. Los
   writeups clasifican por `platform`; projects y certificates por `group`
   (lista cerrada de `lib/content-kinds.js`). Ningún registro toca `public/`:
   tras añadir un valor, regenera el índice si el contenido cambió.

   ```bash
   npm run content:registry -- list
   npm run content:registry -- platform <name> [--icon <wave|server|network|database|bug>] [--dry-run]
   npm run content:registry -- tag <tag> [--kind writeup|project|certificate] [--dry-run]
   npm run content:registry -- group <slug> --kind project|certificate [--label <LABEL>] [--dry-run]
   ```

5. **Índice** — `npm run content:index` (`scripts/generate-index.js`):
   regenera `public/index.json` desde las fuentes, con validación fail-loud
   (frontmatter incompleto, tag/grupo fuera de vocabulario o enlaces de writeup
   inválidos detienen el proceso). Este comando se ejecuta automáticamente
   antes de cada build vía `prebuild`, así que un contenido inválido rompe el
   build en lugar de publicarse a medias.

   ```bash
   npm run content:index   # regenera public/index.json (también vía prebuild)
   ```

## Principios del proyecto

- **Honestidad ante todo:** estados reales en la UI; nada de datos fabricados.
- **Fail-loud:** el contenido inválido detiene el pipeline y el build; nunca se
  publica a medias.
- **Vocabularios cerrados:** los clasificadores viven en `lib/` y se amplían
  solo con el CLI de registros, que actualiza lib y tests en un solo paso.
- **Idempotencia:** los CLIs imprimen el plan completo antes de actuar y
  soportan `--dry-run`; sin TTY fallan de forma explícita, nunca se cuelgan.
- **Parser YAML determinista:** `js-yaml` va pineado a versión exacta (sin `^`)
  a propósito — el parseo del frontmatter debe ser idéntico en todo entorno.

## CI

GitHub Actions ejecuta el gate completo en cada push (cualquier rama) y en
pull request hacia `main` (`.github/workflows/ci.yml`): el índice de contenido
commiteado debe coincidir con el generador (gate de frescura) y el gate local
es idéntico al de CI:

```bash
npm ci
npm run content:index && git diff --exit-code -- public/index.json   # índice al día
npm test   # typecheck + build + suite completa
```

## Licencia

**Todos los derechos reservados.** Este repositorio no lleva ninguna licencia
permisiva (decisión explícita del propietario): consultar el código está
permitido, pero reutilizar, modificar o distribuir el software o su contenido
no está permitido sin el consentimiento previo del propietario. Ver
[`LICENSE`](LICENSE) para el aviso completo.
