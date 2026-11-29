// Constelación MINI del hero (L2 del usuario): versión pequeña y estática del
// fondo principal (src/components/ConstellationBackground.tsx) que reemplaza la
// "reja" cyber-grid del banner de WriteupPage/ProjectPage. La tarjeta del hero
// se MANTIENE (borde, gradiente, shadow-card, overflow-hidden); sólo cambia
// esta capa de fondo.
//
// Reglas de diseño de esta capa:
// - Determinista: mulberry32 con semilla fija calculada una sola vez en ámbito
//   de módulo — sin Math.random, renders y tests estables.
// - ~20 nodos / ~24 aristas por emparejamiento por distancia (umbral simple),
//   paleta reducida: cian #60a7bf de base, a lo sumo 2 verdes #91c48b y 1
//   ámbar #c4a972.
// - Opacidades bajas (aristas 0.05–0.12, nodos 0.4–0.7) para no competir con
//   el título.
// - blur(3px) sobre la capa interior — MÁS desenfoque que el fondo principal
//   (blur(1.5px)), así el texto del hero se lee con nitidez.
// - SIN paquetes, SIN animaciones, SIN viñeta (el gradiente de la tarjeta se
//   ve a través) — por eso tampoco hay guarda de prefers-reduced-motion.
// La raíz es un div ABSOLUTO porque vive dentro de la tarjeta `relative
// overflow-hidden` del hero; el contenido del hero queda en `relative z-10`.

interface HeroNode {
  x: number;
  y: number;
  r: number;
  accent: 'green' | 'amber' | null;
}

interface HeroEdge {
  a: number;
  b: number;
  op: number;
}

const W = 1440;
const H = 420;

// Semilla fija ("HERO" en ASCII): el grafo es idéntico en cada render.
const SEED = 0x4845524f;

const NODE_COUNT = 20;
const EDGE_TARGET = 24;
const MAX_DEGREE = 4;
const MAX_DIST = 340;

// Semilla fija calculada una sola vez en ámbito de módulo (patrón del fondo
// principal): renders predecibles, cero entropía de ejecución.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Nodos: distribución homogénea con margen de 24 px (el banner es corto y
// ancho; sin banda calm — el título vive encima de esta capa, no dentro).
function sampleNodes(rand: () => number): HeroNode[] {
  const nodes: HeroNode[] = [];
  for (let i = 0; i < NODE_COUNT; i += 1) {
    nodes.push({
      x: 24 + rand() * (W - 48),
      y: 24 + rand() * (H - 48),
      r: 2.2 + rand() * 3.4,
      accent: null,
    });
  }
  return nodes;
}

// Aristas: pares bajo umbral de distancia, ordenados por cercanía, con tope
// de grado y de total — versión simple del emparejamiento del fondo principal.
function buildEdges(nodes: HeroNode[], rand: () => number): HeroEdge[] {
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
  for (const pass of [0, 1]) {
    for (const pair of pairs) {
      if (picked.length >= EDGE_TARGET) break;
      const key = `${pair.i}:${pair.j}`;
      if (seen.has(key)) continue;
      if (pass === 0 && pair.d > MAX_DIST) continue;
      if (degree[pair.i] >= MAX_DEGREE || degree[pair.j] >= MAX_DEGREE) continue;
      seen.add(key);
      picked.push(pair);
      degree[pair.i] += 1;
      degree[pair.j] += 1;
    }
    if (picked.length >= EDGE_TARGET) break;
  }

  return picked.map((pair) => {
    const op = 0.05 + rand() * (0.12 - 0.05);
    return { a: pair.i, b: pair.j, op: Math.round(op * 100) / 100 };
  });
}

// Grafo completo, precalculado una vez en ámbito de módulo.
function buildGraph(): { nodes: HeroNode[]; edges: HeroEdge[] } {
  const rand = mulberry32(SEED);
  const nodes = sampleNodes(rand);
  const edges = buildEdges(nodes, rand);

  // Acentos: 2 nodos verdes y 1 ámbar, distintos entre sí (como el fondo
  // principal, en versión reducida para este banner).
  const greens = new Set<number>();
  while (greens.size < 2) greens.add(Math.floor(rand() * nodes.length));
  let amber = Math.floor(rand() * nodes.length);
  while (greens.has(amber)) amber = Math.floor(rand() * nodes.length);
  for (const i of greens) nodes[i].accent = 'green';
  nodes[amber].accent = 'amber';

  return { nodes, edges };
}

const GRAPH = buildGraph();

function nodeFill(node: HeroNode): string {
  if (node.accent === 'green') return '#91c48b';
  if (node.accent === 'amber') return '#c4a972';
  return '#60a7bf';
}

function nodeOpacity(node: HeroNode): number {
  if (node.accent) return 0.7;
  return 0.4 + ((node.x + node.y) % 10) * 0.03; // 0.4–0.67, determinista
}

export function HeroConstellation() {
  const { nodes, edges } = GRAPH;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Capa interior bajo blur estático: el filtro nunca se anima. */}
      <div className="absolute inset-0" style={{ filter: 'blur(3px)' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          {/* aristas: alfa muy baja para no pelear con el título */}
          <g stroke="#60a7bf" strokeWidth="1.25" strokeLinecap="round">
            {edges.map((edge, edgeIndex) => (
              <line
                key={edgeIndex}
                x1={nodes[edge.a].x}
                y1={nodes[edge.a].y}
                x2={nodes[edge.b].x}
                y2={nodes[edge.b].y}
                strokeOpacity={edge.op}
              />
            ))}
          </g>
          {/* nodos: cian de base, a lo sumo 2 verdes y 1 ámbar */}
          <g>
            {nodes.map((node, nodeIndex) => (
              <circle
                key={nodeIndex}
                cx={node.x}
                cy={node.y}
                r={node.r}
                fill={nodeFill(node)}
                fillOpacity={nodeOpacity(node)}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
