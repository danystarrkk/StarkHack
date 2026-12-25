# Design Migration (`newfront/` → `src/`)
Branch: `main` | Status: `completed` | Route: inline (ordered phases)

## Specs
- S1: Audit `newfront/` vs `src/`, list components/styles/utilities to migrate/update and check dependencies.
- S2: Phase 1 — Migrate matte color tokens (`#0C0F14`, `#13171F`, `#1A202B`, `#232A36`, `#60A7BF`, `#7BB07E`, `#C8A96A`, `#C87F84`), Inter + JetBrains Mono typography, radii (`6px`, `8px`, `12px`), spacing, Tailwind 4 utilities, `prefers-reduced-motion`, film grain, and thin scrollbars into `src/index.css` and `index.html`.
- S3: Phase 2 — Migrate global chrome & navigation: `Navbar` (`×͜× STARKHACK` left opening terminal, centered nav links, `Buscar... Ctrl+K` + compact `Globe` ES/EN dropdown right), minimalist `Footer` (`© STARKHACK` + links), `SearchModal` (`Ctrl+K`) over real index data, `MainframeTerminalModal` (`stark@workspace:~`) with aliases (`open`, `abrir`, `cd`, `/writeups`, etc.), matte colors, and clickable pills, plus ES/EN i18n context.
- S4: Phase 3 — Migrate Home Hero (35s terminal sequence, thin vertical cursor, buttons, live real counts), bento Latest Writeups and editorial matte cards (Writeups, Projects, Certifications) without heavy 3D bevels and with semantic matte badges (`Herramientas`, `Automatizaciones`, `Scripts`, `Easy/Medium/Hard`), all backed by real repo data.
- S5: Final validation — Run `npm run build` and `npm run typecheck`, fix any TS/import/Tailwind issues, keep `newfront/` intact, and report for visual review.

## Tasks
- [x] T1 (S1) — Audit `newfront/` vs `src/` and verify dependencies | route: delegated-explore (`research`)
- [x] T2 (S2) — Phase 1: Migrate `src/index.css` and `index.html` design tokens & fonts | route: inline
- [x] T3 (S3) — Phase 2: Add i18n/motion/toast/search and migrate `App.tsx`, `Navbar`, `Footer`, `MainframeTerminalModal` | route: inline
- [x] T4 (S4) — Phase 3: Migrate `TerminalHero`, `Home`, `NewsWriteups`, `FeaturedProjects`, `WriteupsScreen`, `ProjectsScreen`, `CertificationsScreen` | route: inline
- [x] T5 (S5) — Final validation (`npm run build` & `npm run typecheck`), keep `newfront/` | route: inline

## Log
- L1: User requested migrating the new visual design of StarkHack from `newfront/` (written `newfrot/` in prompt; verified folder is `newfront/`) into `src/` preserving all real logic, routes, real data (writeups, projects, certifications), ES/EN support, and configs, following strict phases 1–5 and keeping `newfront/` intact.
