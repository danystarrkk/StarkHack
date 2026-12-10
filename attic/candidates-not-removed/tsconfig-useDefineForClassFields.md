# NO removido (a pedido de "fix everything", pero es carga viva)

**Ítem:** `tsconfig.json` → `"useDefineForClassFields": false`

**Por qué NO se remueve:** no es config muerta. Con `target: ES2022` el default
es `true` (semántica `defineProperty`), así que quitarlo **cambia** la
semántica de class fields. Y sí hay un class field en producción:

- `src/screens/detailRoutes.tsx:247` → `state: { hasError: boolean } = { hasError: false };`
  (clase `DetailErrorBoundary`, un error boundary de React).

La semántica `false` (asignación) es la correcta para ese patrón de React.
Verificado además por diff de build (esbuild emite distinto según este flag).

**Acción tuya:** ninguna. Se queda como está. Este archivo existe para dejar
constancia de que se evaluó y se descartó a propósito.
