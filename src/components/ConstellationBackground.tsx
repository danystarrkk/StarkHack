// Capa decorativa "Red de Constelación" (design/background-studies/04-constellation-net.html)
// llevada al sitio real con el DOBLE de densidad del artboard: 110 nodos en tres
// planos de profundidad y 156 aristas, montada BAJO un blur estático de 1.5 px.
// Look (feedback del usuario): SOLO puntitos — nodos más grandes (~×1.5),
// paleta reducida (cian de base, 4 acentos verdes y 1 ámbar, alfas de nodo/
// arista bajados ~20-25%), SIN estelas (los paquetes viajan como puntos
// simples) y SIN fosforescencia (sin halos, sin sombras). El único desenfoque
// es el blur estático de 1.5 px de la capa.
// Generación 100% determinista: mulberry32 con semilla fija, calculada una sola
// vez en ámbito de módulo — renders predecibles, tests estables, cero entropía
// de ejecución. Sin recursos externos: solo SVG inline y CSS en línea.
//
// Anidamiento: la raíz es un div ABSOLUTO, no `fixed`, porque vive dentro del
// contenedor `pointer-events-none fixed inset-0 z-0` de App.tsx — un `fixed`
// propio se anclaría al viewport de forma independiente y duplicaría el marco.
// `overflow-hidden` en la raíz recorta el sangrado del blur (nunca genera
// scrollbars) y el filtro vive en una capa interior para que la viñeta no se
// desenfoque: el grafo se desdibuja en los bordes, la viñeta se mantiene nítida.

type PlaneId = 'far' | 'mid' | 'near';

interface PlaneSpec {
  id: PlaneId;
  nodeCount: number;
  edgeTarget: number;
  maxDegree: number;
  maxDist: number;
  rMin: number;
  rMax: number;
  edgeOpMin: number;
  edgeOpMax: number;
  strokeWidth: number;
  nodeOpacity: number;
}

interface GraphNode {
  x: number;
  y: number;
  r: number;
  accent: 'green' | 'amber' | null;
}

interface GraphEdge {
  a: number;
  b: number;
  op: number;
}

interface GraphPlane {
  spec: PlaneSpec;
  nodes: GraphNode[];
  edges: GraphEdge[];
  busy: number;
  busyColor: string;
  busyClass: string;
}

interface GraphPacket {
  x: number;
  y: number;
  angle: number;
  len: number;
  index: number;
}

interface Graph {
  planes: GraphPlane[];
  packets: GraphPacket[];
}

const W = 1440;
const H = 900;

// Semilla fija ("CONS" en ASCII): el grafo es idéntico en cada render.
const SEED = 0x434f4e53;

// Banda central despejada (x 34–66%, y central): el contenido vive ahí.
const CALM = { x0: 490, x1: 950, y0: 200, y1: 750 };

// Densidad del artboard ×2: 32+28+50 = 110 nodos, 42+32+82 = 156 aristas.
const PLANES: PlaneSpec[] = [
  {
    id: 'far',
    nodeCount: 32,
    edgeTarget: 42,
    maxDegree: 5,
    maxDist: 430,
    rMin: 2.1,
    rMax: 3,
    edgeOpMin: 0.04,
    edgeOpMax: 0.06,
    strokeWidth: 1.25,
    nodeOpacity: 0.38,
  },
  {
    id: 'mid',
    nodeCount: 28,
    edgeTarget: 32,
    maxDegree: 5,
    maxDist: 450,
    rMin: 3.9,
    rMax: 5.1,
    edgeOpMin: 0.07,
    edgeOpMax: 0.1,
    strokeWidth: 1.5,
    nodeOpacity: 0.7,
  },
  {
    id: 'near',
    nodeCount: 50,
    edgeTarget: 82,
    maxDegree: 6,
    maxDist: 470,
    rMin: 4.2,
    rMax: 8.1,
    edgeOpMin: 0.08,
    edgeOpMax: 0.15,
    strokeWidth: 1.5,
    nodeOpacity: 0.7,
  },
];

const PK_DURATION = [12, 14.5, 16, 18];
const PK_DELAY = [-3.5, -9, -1.2, -6.4];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number, mean: number, sd: number): number {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Muestreo con bandas de composición: cúmulos arriba-izquierda y abajo-derecha,
// resto disperso, y el rectángulo central de contenido rechazado (calm band).
function sampleNode(rand: () => number, spec: PlaneSpec): GraphNode {
  let x = W / 2;
  let y = H / 2;
  let placed = false;
  for (let attempt = 0; attempt < 64; attempt += 1) {
    const roll = rand();
    if (roll < 0.4) {
      x = gauss(rand, 265, 150);
      y = gauss(rand, 210, 150);
    } else if (roll < 0.8) {
      x = gauss(rand, 1155, 155);
      y = gauss(rand, 680, 155);
    } else {
      x = 36 + rand() * (W - 72);
      y = 36 + rand() * (H - 72);
    }
    x = Math.min(W - 36, Math.max(36, x));
    y = Math.min(H - 36, Math.max(36, y));
    if (!(x > CALM.x0 && x < CALM.x1 && y > CALM.y0 && y < CALM.y1)) {
      placed = true;
      break;
    }
  }
  if (!placed) {
    // Fallback deterministicista: margen izquierdo/derecho, siempre fuera de la banda.
    x = rand() < 0.5 ? 60 + rand() * 380 : 1010 + rand() * 380;
    y = 60 + rand() * 780;
  }
  return { x, y, r: spec.rMin + rand() * (spec.rMax - spec.rMin), accent: null };
}

// Aristas: pares intra-plano bajo umbral de distancia, ordenados por cercanía,
// con tope de grado y de total. Los pases extra relajan distancia/gradiente
// sólo si hicieran falta para alcanzar el objetivo (el total es exacto).
function buildEdges(nodes: GraphNode[], spec: PlaneSpec, rand: () => number): GraphEdge[] {
  const pairs: Array<{ i: number; j: number; d: number }> = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      pairs.push({ i, j, d: Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) });
    }
  }
  pairs.sort((a, b) => a.d - b.d || a.i - b.i || a.j - b.j);

  const degree = new Array<number>(nodes.length).fill(0);
  const picked: typeof pairs = [];
  const seen = new Set<string>();
  for (const pass of [0, 1, 2]) {
    for (const pair of pairs) {
      if (picked.length >= spec.edgeTarget) break;
      const key = `${pair.i}:${pair.j}`;
      if (seen.has(key)) continue;
      if (pass === 0 && pair.d > spec.maxDist) continue;
      if (pass < 2 && (degree[pair.i] >= spec.maxDegree || degree[pair.j] >= spec.maxDegree)) continue;
      seen.add(key);
      picked.push(pair);
      degree[pair.i] += 1;
      degree[pair.j] += 1;
    }
    if (picked.length >= spec.edgeTarget) break;
  }

  return picked.map((pair) => {
    const op = spec.edgeOpMin + rand() * (spec.edgeOpMax - spec.edgeOpMin);
    return { a: pair.i, b: pair.j, op: Math.round(op * 100) / 100 };
  });
}

function indices(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i);
}

function pickDistinct(pool: number[], count: number, rand: () => number): Set<number> {
  const picked = new Set<number>();
  let guard = 0;
  while (picked.size < count && guard < 1000) {
    picked.add(pool[Math.floor(rand() * pool.length)]);
    guard += 1;
  }
  return picked;
}

function edgeMid(nodes: GraphNode[], edge: GraphEdge): { x: number; y: number } {
  const a = nodes[edge.a];
  const b = nodes[edge.b];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function nearestEdgeIndex(
  nodes: GraphNode[],
  edges: GraphEdge[],
  tx: number,
  ty: number,
  skip: Set<number>
): number {
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < edges.length; i += 1) {
    if (skip.has(i)) continue;
    const mid = edgeMid(nodes, edges[i]);
    const d = Math.hypot(mid.x - tx, mid.y - ty);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

// Grafo completo, precalculado una vez en ámbito de módulo.
function buildGraph(): Graph {
  const rand = mulberry32(SEED);
  const planes: GraphPlane[] = PLANES.map((spec) => {
    const nodes: GraphNode[] = [];
    for (let i = 0; i < spec.nodeCount; i += 1) nodes.push(sampleNode(rand, spec));
    return {
      spec,
      nodes,
      edges: buildEdges(nodes, spec, rand),
      busy: -1,
      busyColor: '#8cc6dd',
      busyClass: 'cbg-b1',
    };
  });

  const midPlane = planes[1];
  const nearPlane = planes[2];

  // Acentos (paleta reducida): 4 nodos verdes (2 medios + 2 cercanos) y 1 ámbar
  // (cercano). Sin halos: la fosforescencia se eliminó por completo.
  for (const i of pickDistinct(indices(midPlane.nodes.length), 2, rand)) {
    midPlane.nodes[i].accent = 'green';
  }
  const nearGreens = pickDistinct(indices(nearPlane.nodes.length), 2, rand);
  for (const i of nearGreens) nearPlane.nodes[i].accent = 'green';
  const amberPool = indices(nearPlane.nodes.length).filter((i) => !nearGreens.has(i));
  for (const i of pickDistinct(amberPool, 1, rand)) nearPlane.nodes[i].accent = 'amber';

  // 4 paquetes sobre las aristas largas del plano cercano, sin compartir nodos.
  const nearEdges = nearPlane.edges;
  const ranked = nearEdges
    .map((edge, i) => ({
      i,
      len: Math.hypot(nearPlane.nodes[edge.b].x - nearPlane.nodes[edge.a].x, nearPlane.nodes[edge.b].y - nearPlane.nodes[edge.a].y),
    }))
    .sort((a, b) => b.len - a.len || a.i - b.i);
  const usedNodes = new Set<number>();
  const packetEdges: number[] = [];
  for (const strict of [true, false]) {
    for (const candidate of ranked) {
      if (packetEdges.length >= PK_DURATION.length) break;
      if (packetEdges.includes(candidate.i)) continue;
      const edge = nearEdges[candidate.i];
      if (strict && (usedNodes.has(edge.a) || usedNodes.has(edge.b))) continue;
      usedNodes.add(edge.a);
      usedNodes.add(edge.b);
      packetEdges.push(candidate.i);
    }
    if (packetEdges.length >= PK_DURATION.length) break;
  }
  const packets: GraphPacket[] = packetEdges.map((edgeIndex, k) => {
    const edge = nearEdges[edgeIndex];
    const a = nearPlane.nodes[edge.a];
    const b = nearPlane.nodes[edge.b];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    return {
      x: a.x,
      y: a.y,
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      len,
      index: k,
    };
  });

  // Aristas de tráfico: una verde en el cúmulo inferior-izquierdo del plano
  // medio y una cian en el cúmulo inferior-derecho del plano cercano.
  midPlane.busy = nearestEdgeIndex(midPlane.nodes, midPlane.edges, 330, 700, new Set());
  midPlane.busyColor = '#91c48b';
  midPlane.busyClass = 'cbg-b1';
  const packetSet = new Set(packetEdges);
  nearPlane.busy = nearestEdgeIndex(nearPlane.nodes, nearPlane.edges, 1120, 660, packetSet);
  nearPlane.busyColor = '#8cc6dd';
  nearPlane.busyClass = 'cbg-b2';

  return { planes, packets };
}

const GRAPH = buildGraph();

// Rutas de paquetes: keyframes con la distancia real de cada arista (dato determinista).
const ROUTE_CSS = GRAPH.packets
  .map(
    (packet) => `@keyframes cbg-route-${packet.index} {
  0% { transform: translate(0, 0); opacity: 0; }
  8% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translate(${packet.len.toFixed(1)}px, 0); opacity: 0; }
}`
  )
  .join('\n');

// Sólo transform y opacity en toda la animación: ningún filtro animado.
const STYLE_CSS = `.cbg-layer-far { animation-name: cbg-drift-far; animation-duration: 95s; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.cbg-layer-mid { animation-name: cbg-drift-mid; animation-duration: 58s; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.cbg-layer-near { animation-name: cbg-drift-near; animation-duration: 34s; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
@keyframes cbg-drift-far { 0%, 100% { transform: translate(7px, 5px); } 50% { transform: translate(-8px, -6px); } }
@keyframes cbg-drift-mid { 0%, 100% { transform: translate(13px, -8px); } 50% { transform: translate(-12px, 9px); } }
@keyframes cbg-drift-near { 0%, 100% { transform: translate(-9px, 7px); } 50% { transform: translate(11px, -9px); } }
.cbg-n, .cbg-f { transform-box: fill-box; transform-origin: center; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.cbg-n { opacity: ${PLANES[1].nodeOpacity}; animation-name: cbg-pulse; }
.cbg-f { opacity: ${PLANES[0].nodeOpacity}; animation-name: cbg-breathe; }
@keyframes cbg-pulse { 0%, 100% { opacity: .45; transform: scale(1); } 50% { opacity: .8; transform: scale(1.4); } }
@keyframes cbg-breathe { 0%, 100% { opacity: .27; } 50% { opacity: .47; } }
.cbg-busy { opacity: .08; stroke-linecap: round; animation-name: cbg-traffic; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
@keyframes cbg-traffic { 0%, 100% { opacity: .04; } 42%, 58% { opacity: .16; } }
.cbg-b1 { animation-duration: 9s; animation-delay: -3s; }
.cbg-b2 { animation-duration: 12.5s; animation-delay: -7s; }
.cbg-s0 { animation-duration: 3.4s; animation-delay: -0.6s; }
.cbg-s1 { animation-duration: 3.9s; animation-delay: -2.1s; }
.cbg-s2 { animation-duration: 4.4s; animation-delay: -3.3s; }
.cbg-s3 { animation-duration: 4.9s; animation-delay: -1.4s; }
.cbg-s4 { animation-duration: 5.3s; animation-delay: -4.2s; }
.cbg-s5 { animation-duration: 5.7s; animation-delay: -2.7s; }
.cbg-s6 { animation-duration: 6s; animation-delay: -5.1s; }
.cbg-s7 { animation-duration: 3.6s; animation-delay: -1.9s; }
.cbg-pk { opacity: .8; animation-timing-function: linear; animation-iteration-count: infinite; }
.cbg-pk0 { animation-name: cbg-route-0; animation-duration: 12s; animation-delay: -3.5s; }
.cbg-pk1 { animation-name: cbg-route-1; animation-duration: 14.5s; animation-delay: -9s; }
.cbg-pk2 { animation-name: cbg-route-2; animation-duration: 16s; animation-delay: -1.2s; }
.cbg-pk3 { animation-name: cbg-route-3; animation-duration: 18s; animation-delay: -6.4s; }
${ROUTE_CSS}
@media (prefers-reduced-motion: reduce) {
  .cbg-layer-far, .cbg-layer-mid, .cbg-layer-near, .cbg-n, .cbg-f, .cbg-busy, .cbg-pk { animation: none !important; }
}`;

// Viñeta: los nodos se funden en el borde hacia la base del sitio #05070a
// (los stops rgb se actualizan junto con el oscurecimiento del fondo).
const VIGNETTE_CSS =
  'radial-gradient(118% 92% at 50% 42%, rgba(5, 7, 10, 0) 38%, rgba(5, 7, 10, 0.34) 70%, rgba(5, 7, 10, 0.8) 100%)';

function nodeFill(node: GraphNode): string {
  if (node.accent === 'green') return '#91c48b';
  if (node.accent === 'amber') return '#c4a972';
  return '#60a7bf';
}

function renderPlane(plane: GraphPlane, planeIndex: number) {
  const nodes = plane.nodes;
  const isNear = plane.spec.id === 'near';
  const farClass = plane.spec.id === 'far' ? 'cbg-f' : 'cbg-n';
  return (
    <g key={plane.spec.id} className={`cbg-layer-${plane.spec.id}`}>
      {/* aristas: 4–15% de alfa según plano de profundidad */}
      <g stroke="#60a7bf" strokeWidth={plane.spec.strokeWidth} strokeLinecap="round">
        {plane.edges.map((edge, edgeIndex) =>
          edgeIndex === plane.busy ? null : (
            <line
              key={edgeIndex}
              x1={nodes[edge.a].x}
              y1={nodes[edge.a].y}
              x2={nodes[edge.b].x}
              y2={nodes[edge.b].y}
              strokeOpacity={edge.op}
            />
          )
        )}
      </g>
      {/* nodos: respiro lento desfasado por fase (3.4–6 s, opacity + scale) */}
      <g>
        {nodes.map((node, nodeIndex) => (
          <circle
            key={nodeIndex}
            className={`${farClass} cbg-s${(nodeIndex + planeIndex * 3) % 8}`}
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill={nodeFill(node)}
          />
        ))}
      </g>
      {/* arista de tráfico: se iluminan en ciclo (sólo opacity) */}
      {plane.busy >= 0 && (
        <line
          className={`cbg-busy ${plane.busyClass}`}
          x1={nodes[plane.edges[plane.busy].a].x}
          y1={nodes[plane.edges[plane.busy].a].y}
          x2={nodes[plane.edges[plane.busy].b].x}
          y2={nodes[plane.edges[plane.busy].b].y}
          stroke={plane.busyColor}
          strokeWidth="1.9"
        />
      )}
      {/* paquetes: puntos simples que viajan sobre la arista — sin estela y
          sin halo; rotate del padre alinea +x con la arista */}
      {isNear
        ? GRAPH.packets.map((packet) => (
            <g
              key={`pk${packet.index}`}
              transform={`translate(${packet.x.toFixed(1)} ${packet.y.toFixed(1)}) rotate(${packet.angle.toFixed(2)})`}
            >
              <g
                className={`cbg-pk cbg-pk${packet.index}`}
                style={{ transform: `translate(${(packet.len * 0.55).toFixed(1)}px, 0)` }}
              >
                <circle r="2.6" fill="#8cc6dd" />
              </g>
            </g>
          ))
        : null}
    </g>
  );
}

export function ConstellationBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{STYLE_CSS}</style>
      {/* Capa bajo blur estático: el filtro no se anima jamás. */}
      <div className="absolute inset-0" style={{ filter: 'blur(1.5px)' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          {GRAPH.planes.map((plane, planeIndex) => renderPlane(plane, planeIndex))}
        </svg>
      </div>
      <div className="absolute inset-0" style={{ background: VIGNETTE_CSS }} />
    </div>
  );
}
