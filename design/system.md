# StarkHack — Design System

Tokens extraídos de las fuentes reales del proyecto: `src/index.css` (tema Tailwind v4, cuerpo, fondos, motion) y `tailwind.config.js` (paleta extendida). Solo valores presentes en esas fuentes; nada inventado.

## Colors

### Superficies y fondo

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--color-bg-base` | `#05070a` | Fondo base del `body`, fondo de la terminal, scrollbar track (oscurecido desde `#0b0e15` en la elegance pass: ~32% más oscuro para separar base de tarjetas `#10141c`; de nuevo oscurecido desde `#070a0f` (L3)) | `src/index.css` (`body`), `src/App.tsx` |
| `--color-bg-surface` | `#10141c` | Tarjetas, ventana de terminal, paneles | uso dominante en `src/components/*` |
| `--color-bg-elevated` | `#141821` | Barra de título de la terminal, cabeceras internas | uso en `src/components/*` |
| `--color-bg-deep` | `#13151a` | Variante de fondo (`deep-bg`) | `tailwind.config.js` |
| `--color-bg-card-deep` | `#1c212b` | Tarjeta elevada (`deep-card`) | `tailwind.config.js` |
| `--color-bg-search` | `#0d0f14` | Superficie de input/búsqueda (`deep-search`) | `tailwind.config.js` |
| `--color-bg-nord0` | `#2e3440` | Escala Nord 0 (borde fuerte) | `tailwind.config.js` |

### Bordes

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--color-border` | `#1b1f29` | Hairline de tarjetas, separadores, bordes de terminal | uso dominante en `src/components/*` |
| `--color-border-strong` | `#242936` | Borde en hover, thumb de scrollbar | uso en `src/components/*`, `src/index.css` |
| `--color-border-nord1` | `#3b4252` | Borde Nord alternativo | `tailwind.config.js` |

### Texto

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--color-text-primary` | `#e1e1e1` | Texto cuerpo, títulos | `src/index.css` (`body`) |
| `--color-text-secondary` | `#bdc8cf` | Texto secundario, valores de datos | uso en `src/components/*` |
| `--color-text-muted` | `#879299` | Metadata, prompts secundarios, labels | uso en `src/components/*` |
| `--color-text-faint` | `#5a6673` | Texto tenue, placeholders, UID/GID | uso en `src/components/*` |
| `--color-text-dim` | `#3d484e` | Separadores `•`, texto casi oculto | uso en `src/components/*` |

### Acentos y estados

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--color-accent` | `#60a7bf` | Cian primario: prompts, links, glow, grid dots (272 usos) | uso dominante en `src/*` |
| `--color-accent-soft` | `#8cc6dd` | Cian claro: segundas capas de acento, polvo de datos | uso en `src/*` |
| `--color-success` | `#91c48b` | Estado OK, "TLS 1.3 ENCRYPTED", verde terminal | uso en `src/components/*` |
| `--color-primary` | `#3da861` | Verde primario del tema (`primary`) | `tailwind.config.js` |
| `--color-warning` | `#c4a972` | Ámbar: acento de estela, avisos | uso en `src/*` |
| `--color-warning-soft` | `#d2b57d` | Ámbar claro: estelas, chips | uso en `src/*` |
| `--color-danger` | `#d38e91` | Errores, estados de falla | uso en `src/components/*` |
| `--color-danger-soft` | `#ecc3be` | Rojo suave de error | uso en `src/*` |

### Paleta Nord (soporte, activos en `tailwind.config.js`)

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `nord4` | `#d8dee9` | Texto Nord claro | `tailwind.config.js` |
| `nord7` | `#8fbcbb` | Turquesa Nord | `tailwind.config.js` |
| `nord8` | `#88c0d0` | Cian Nord | `tailwind.config.js` |
| `nord9` | `#81a1c1` | Azul Nord | `tailwind.config.js` |
| `nord11` | `#bf616a` | Rojo Nord | `tailwind.config.js` |
| `nord13` | `#ebcb8b` | Amarillo Nord | `tailwind.config.js` |
| `nord14` | `#a3be8c` | Verde Nord | `tailwind.config.js` |
| `nord15` | `#b48ead` | Púrpura Nord | `tailwind.config.js` |

## Typography

Sistema de dos familias (elegance pass, L1): Inter = cuerpo Y todos los títulos (H1 = Inter semibold, jerarquía por tamaño); JetBrains Mono = SOLO labels caps, badges, telemetría, fechas, contadores y código (nunca prosa — las raíces de pantalla no forzan mono). Instrument Serif se retiró (L5).

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--font-sans` | `'Inter', system-ui, …` | Body por defecto y TODOS los títulos: H1 `text-4xl sm:text-5xl font-semibold tracking-tight text-[#e1e1e1]` sólido (sin serif, sin gradiente ni drop-shadow), H2/H3 (`font-semibold`, 600), párrafos, descripciones | `src/index.css` (`body`), `tailwind.config.js` |
| `--font-mono` | `'JetBrains Mono', ui-monospace, …` | Labels caps `tracking-wider`, badges, pills, breadcrumbs, telemetría, fechas, contadores, código | `src/index.css` (`@theme`) |

Pesos: 400 cuerpo · 600 títulos (H1/H2/H3) y labels fuertes · sin `font-extrabold` en títulos. Escala de títulos normalizada entre pantallas (H1 4xl→5xl; H1/H3 = 600). Sin `font-display` en ninguna parte (la clase se eliminó de los 9 usos en 8 archivos).

**Enlaces (estilo único S5):** `text-[#60a7bf] underline decoration-[#60a7bf]/40 underline-offset-4 hover:decoration-[#60a7bf]`.

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `--font-mono` | `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` | Labels caps, badges, telemetría y código (NO es la familia del body) | `src/index.css` (`@theme`) |
| `--font-sans` | `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | Body y títulos | `src/index.css` (`@theme`), `tailwind.config.js` |

Escala observada (clases en uso, no hay tokens de tamaño declarados): `text-[11px]` telemetría · `text-xs` labels · `text-sm` cuerpo compacto · `text-base/lg` prompts · `text-xl/2xl/3xl` títulos hero. Pesos 400/500/600/700 (cargados en `index.html` para Inter y JetBrains Mono). Tracking: `tracking-wider` en labels mayúsculas.

## Spacing

No hay tokens de spacing declarados; el ritmo observado es base 8 px con utilidades Tailwind: `gap-1.5/3`, `p-4/5/6`, secciones `space-y-12 sm:space-y-16` (`src/screens/Home.tsx`), tarjetas `px-6 py-10`.

## Radius

| Valor | Uso | Origen |
| --- | --- | --- |
| `rounded-lg` (8 px) | Tarjetas y ventana de terminal | `src/components/*` |
| `rounded` (4 px) | Cajas internas (telemetría, outputs) | `src/components/*` |
| `rounded-full` | Dots de estado y controles de ventana | `src/components/*` |

## Shadows

| Valor | Uso | Origen |
| --- | --- | --- |
| `shadow-2xl` | Elevación de la ventana de terminal | `src/components/TerminalHero.tsx` |
| `0 0 6px #91c48b` / `0 0 8px #60a7bf` | Glow de dots y cursor (neón) | `src/components/TerminalHero.tsx` |
| Borde superior gradiente `via-[#60a7bf]/30` | Hairline de acento en tarjetas | `src/components/TerminalHero.tsx` |

## Shadows

Escala nominal única definida en `tailwind.config.js` (`theme.extend.boxShadow`) — toda tarjeta/overlay de la web usa estos tokens, sin sombras ad-hoc:

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `shadow-card` | `0 1px 2px rgba(255,255,255,0.04), 0 8px 24px -12px rgba(255,255,255,0.08)` | Reposo de toda tarjeta/panel — halo BLANCO tenue (pase mate: las sombras negras no se notan sobre interfaz oscura) | `tailwind.config.js` |
| `shadow-card-hover` | `0 2px 4px rgba(255,255,255,0.05), 0 16px 40px -16px rgba(255,255,255,0.11)` | Hover elevado de tarjetas clickeables (con `hover:-translate-y-1`) | `tailwind.config.js` |
| `shadow-elevated` | `0 4px 8px rgba(255,255,255,0.06), 0 24px 56px -16px rgba(255,255,255,0.13)` | Overlays: modal terminal, dropdowns, lightbox, menú móvil | `tailwind.config.js` |
| `shadow-glow-accent` | `0 0 8px rgba(96,167,191,0.10), 0 0 24px -8px rgba(96,167,191,0.15)` | Presupuesto S4 ≤3: solo 2 usos primarios (mascot `×͜×` en Navbar, `ACCESS_MAINFRAME` en TerminalHero). Cian mate, nunca decorativo | `tailwind.config.js` |

Excepciones conservadas a propósito: micro-LEDs de estado (dots 1.5-2px con glow de su matiz), `drop-shadow` de títulos gradiente, glows de icon-tiles por matiz y el halo coral del avatar — elementos identitarios, no sombras de tarjeta.

## Motion (elegance pass)

| Token | Valor | Uso | Origen |
| --- | --- | --- | --- |
| `ease-elegant` | `cubic-bezier(0.22, 1, 0.36, 1)` | Curva única de la web para transiciones de estado y elevación | `tailwind.config.js` (`transitionTimingFunction`) |
| `duration-350` | `350ms` | Cambios de estado (bordes, colores, glow) | `tailwind.config.js` (`transitionDuration`) |
| `duration-450` | `450ms` | Elevación (transform + box-shadow en hover) | `tailwind.config.js` |

Regla: paneles estáticos llevan solo `shadow-card` (sin hover-lift); solo las tarjetas clickeables elevan. Imágenes cover mantienen `duration-500` (pin de tests) con `ease-elegant` añadido.

## Motion

Reglas fijadas en `src/index.css` (comentario del bloque motion):

- `reveal-in` 550 ms `cubic-bezier(.16,.84,.44,1)` bajo `data-reveal`; solo aplica con `.reveal-ready` en `<html>` (degradación segura sin JS).
- Fondos vivos: `glow-breathe` 18/24 s, `dust-drift` 30/48 s, cuatro `streak` 14–26 s desfasados, `cursor-blink` 1 s step.
- Transform/translate únicamente en estelas (nunca opacidad animada — se leería como parpadeo).
- `prefers-reduced-motion: reduce` anula toda animación y deja los reveals visibles.

## Component rules

- **Terminal window**: barra de título con tres dots (`#ff5f56`, `#ffbd2e`, `#27c93f`), título `stark@deep-sea:~ (zsh)`, telemetría a la derecha (TLS/session); cuerpo con prompt `-> ~` + `whoami` y caja de output con borde `#1b1f29`.
- **Labels de sección**: mayúsculas, `tracking-wider`, entre corchetes `[ … ]` o patrón `FACET_0N // NOMBRE`.
- **Estados**: hover de tarjeta = `border-[#242936]` + `translate-y-(-0.5)`; focus visible requerido; foco cian.
- **Contenido honesto**: sin placeholders; todo dato mostrado viene del pipeline (`public/index.json`).
