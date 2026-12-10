# Removido de `tailwind.config.js`, `tsconfig.json` y `vite.config.ts`

**Qué se removió:**

```js
// tailwind.config.js
darkMode: "class",
```

```jsonc
// tsconfig.json
"experimentalDecorators": true,
"paths": { "@/*": ["./*"] }        // alias sin ningún uso
```

```ts
// vite.config.ts — resolve.alias completo (sin ningún uso)
import path from 'path';
import { fileURLToPath } from 'node:url';
resolve: {
  alias: { '@': path.dirname(fileURLToPath(import.meta.url)) }
}
```

**Por qué:** config muerta — `darkMode: "class"` sin ninguna variante `dark:`
en el código (grep: 0 usos); `experimentalDecorators` sin un solo decorador
(solo JSDoc `@property`); alias `@` definido en dos configs sin ningún
`from '@/'` en el repo (grep: 0 usos).

**Nota:** el glob `./scripts/**/*.{ts,tsx}` de `content` SÍ se corrigió (no se
removió) a `./scripts/**/*.{js,ts,tsx}`: los CLIs son `.js` y el glob anterior
no matcheaba nada.

**Evidencia de inocuidad (build baseline vs build sin esta config):**
- JS del bundle: **byte-idéntico**.
- CSS: sin cambios por estos ítems (la única diferencia del build provino de
  autoprefixer, ver `postcss-autoprefixer.md`).
