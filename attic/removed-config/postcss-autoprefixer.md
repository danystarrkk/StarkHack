# Removido de `postcss.config.js` + `package.json` (devDependencies)

**Qué se removió:**

```js
// postcss.config.js (plugin eliminado)
autoprefixer: {},
```

```json
// package.json devDependencies (dependencia eliminada)
"autoprefixer": "^10.6.1",
```

**Por qué:** con Tailwind CSS 4 (`@tailwindcss/postcss`) el motor interno ya
aplica prefijos de vendor según los targets; `autoprefixer` vía PostCSS es
redundante (guía de migración de Tailwind 4).

**Evidencia de inocuidad (build baseline vs build sin autoprefixer):**
- JS del bundle: **byte-idéntico** (552.363 B ambos).
- CSS: diferencia única y total = 42 bytes menos, exactamente dos
  declaraciones `-o-object-fit:contain;` y `-o-object-fit:cover;`.
  Prefijo de Opera Presto (motor muerto en 2013, fuera de cualquier
  browserslist moderno). Ningún prefijo `-webkit-`/`-moz-`/`-ms-` se perdió.

**Riesgo residual:** prácticamente nulo; solo navegadores anteriores a 2014
perderían `object-fit` (y ya no navegaban la web moderna).
