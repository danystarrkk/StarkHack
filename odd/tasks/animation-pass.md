# Pase de animaciones elegantes (animation-pass)

Añadir movimiento a toda la web con animaciones interactivas pero elegantes y
formales: el sitio es la única fuente de verdad del dueño para conseguir trabajo.
Sin circo: motion sutil y consistente, solo `transform`/`opacity`, siempre con
`prefers-reduced-motion`.

## Specs

- S1 — "vamos a agregar animaciones en toda la web mucho mas interactivas pero elengantes que sea presentable"
- S2 — "este es mi unica fuente de verdad para conseguir un trabajo por lo que tiene que ser elegante y formal"
- S3 — "darle vida a la web"

## Tasks

- T1 · S1,S2 · ruta: writer A · commit: pendiente — Transiciones de ruta con fade+slide keyed sobre `<Outlet />` (`src/App.tsx` / `src/app/`).
- T2 · S1 · ruta: writer A · commit: pendiente — Cobertura de reveal `data-reveal` en detalle (`WriteupPage`, `ProjectPage`), `screens/Home` y `screens/NotFound`.
- T3 · S1,S2 · ruta: writer B · commit: pendiente — Navbar: subrayado animado del link activo, hover/focus con transición, entrada del menú móvil (hoy monta de golpe).
- T4 · S1 · ruta: writer B · commit: pendiente — Footer: hover/focus de enlaces y reveal (hoy 0 transiciones en el archivo).
- T5 · S1,S2 · ruta: writer C · commit: pendiente — Micro-interacciones de tarjetas y CTA: estado `active` de press, flechas con slide consistente, `focus-visible`.
- T6 · S1,S2 · ruta: inline (padre) · commit: pendiente — `npm test` completo, revisión del diff y actualización de `design/system.md` (sección Motion).

## Log

L1 — "luego aprovecha para darle vida a la web es decir vamos a agregar animaciones en toda la web mucho mas interactivas pero elengantes que sea presentable este es mi unica fuente de verdad para conseguir un trabajo por lo que tiene que ser elegante y formal"

L2 — Mapa del explorador (evidence): reveal por IntersectionObserver en `src/lib/reveal.ts` con stagger `--reveal-delay` = índice × 60ms (cap 300ms); `data-reveal` solo en About(6), Writeups(2), Projects(2), Certifications(1), NewsWriteups(1), FeaturedProjects(1), TerminalHero(1); **cero** en `WriteupPage`, `ProjectPage`, `Home`, `NotFound`, `Navbar`, `Footer`. Transiciones densas en listados (23/14/13 por archivo) y **cero** en `Footer.tsx`, `App.tsx`, `ConstellationBackground.tsx`, `HeroConstellation.tsx`. `.motion-glow/.motion-dust/.motion-streak` están definidos pero sin consumidores en `src/` y `App.tsx` tiene prohibido usarlos.

L3 — Pines de `tests/styling.test.ts` que el pase NO puede romper: string exacto `object-cover transition-transform duration-500 group-hover:scale-105` en portadas (ProjectsScreen, FeaturedProjects); `hover:-translate-y-(0.5|1)` en tarjetas de listado; `data-reveal` presente en NewsWriteups/FeaturedProjects/TerminalHero/Writeups/Projects/Certifications/About; modales con `motion-modal-in` y sin substring `animate-in`; `App.tsx` renderiza `<ConstellationBackground />`, llama `initReveal` exactamente una vez y no contiene `motion-dust|motion-streak|motion-glow|bg-blueprint-grid|motion-grid`; keyframes y duraciones pineados (dust 30s/48s, glow 18s/24s, estelas transform-only sin `opacity`); guard de `prefers-reduced-motion` debe seguir incluyendo `.motion-dust-a/b` y `.motion-streak-a`; sin `grid-breathe`.

L4 — Valores de motion acordados para TODO el pase (consistencia entre unidades): curva `ease-elegant` única; cambios de estado `duration-350`, elevación `duration-450`, portadas `duration-500` (pin); entradas/transiciones de ruta 200–320ms con `transform`+`opacity` únicamente, sin rebote ni overshoot; press sutil `active:scale-[0.98]`; foco visible `focus-visible` en todo control interactivo; ningún bucle infinito nuevo salvo los ya aprobados.
