// Wireframe polyhedra for the deck's drifting backdrop (Polyhedra in kinetic.tsx): the solids as
// vertices and edges, a rotation, and an orthographic projection that sorts each edge into the near
// (solid) or far (dashed) half. Pure functions, so the drawing is testable without a browser.

export type Vec3 = readonly [number, number, number];

export type SolidName = "tetrahedron" | "cube" | "octahedron" | "icosahedron" | "dodecahedron" | "prism";

export interface Solid {
  vertices: readonly Vec3[];
  edges: readonly (readonly [number, number])[];
}

const PHI = (1 + Math.sqrt(5)) / 2;

/** Every pair of vertices at the shortest distance: the edges of a regular solid. */
function edgesByLength(vertices: readonly Vec3[]): [number, number][] {
  let min = Infinity;
  const d = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) min = Math.min(min, d(vertices[i], vertices[j]));
  const out: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) if (d(vertices[i], vertices[j]) < min * 1.01) out.push([i, j]);
  return out;
}

/** Scale vertices so the farthest sits on the unit sphere. */
function unit(vertices: Vec3[]): Vec3[] {
  const r = Math.max(...vertices.map((v) => Math.hypot(...v)));
  return vertices.map((v) => [v[0] / r, v[1] / r, v[2] / r] as const);
}

function build(vertices: Vec3[]): Solid {
  const v = unit(vertices);
  return { vertices: v, edges: edgesByLength(v) };
}

const signs = [-1, 1];

export const SOLIDS: Record<SolidName, Solid> = {
  tetrahedron: /*#__PURE__*/ build([
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ]),
  cube: /*#__PURE__*/ build(signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z] as Vec3)))),
  octahedron: /*#__PURE__*/ build([
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]),
  icosahedron: /*#__PURE__*/ build(
    signs.flatMap((a) => signs.flatMap((b) => [[0, a, b * PHI] as Vec3, [a, b * PHI, 0] as Vec3, [b * PHI, 0, a] as Vec3])),
  ),
  dodecahedron: /*#__PURE__*/ build([
    ...signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z] as Vec3))),
    ...signs.flatMap((a) =>
      signs.flatMap((b) => [[0, a / PHI, b * PHI] as Vec3, [a / PHI, b * PHI, 0] as Vec3, [b * PHI, 0, a / PHI] as Vec3]),
    ),
  ]),
  // A triangular prism: two triangles and the three edges joining them (not regular, so its edges
  // are listed rather than found by length).
  prism: /*#__PURE__*/ (() => {
    const tri = [0, 1, 2].map((i) => [Math.cos((i * 2 * Math.PI) / 3), Math.sin((i * 2 * Math.PI) / 3)] as const);
    const vertices = unit([...tri.map(([x, y]) => [x, y, -0.8] as Vec3), ...tri.map(([x, y]) => [x, y, 0.8] as Vec3)]);
    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 0],
      [3, 4],
      [4, 5],
      [5, 3],
      [0, 3],
      [1, 4],
      [2, 5],
    ];
    return { vertices, edges };
  })(),
};

export const SOLID_NAMES = /*#__PURE__*/ Object.keys(SOLIDS) as SolidName[];

/** Rotate about x, then y, then z (radians). */
export function rotate(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  let [x, y, z] = v;
  let c = Math.cos(rx);
  let s = Math.sin(rx);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ry);
  s = Math.sin(ry);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rz);
  s = Math.sin(rz);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}

export interface Projected {
  /** SVG path data for the edges facing the viewer. */
  near: string;
  /** SVG path data for the edges behind the solid's centre (drawn dashed). */
  far: string;
  /** Screen positions of the vertices, nearest last. */
  points: { x: number; y: number; z: number }[];
}

/**
 * Project a solid, rotated, centred at (cx, cy) with circumradius `r`. An edge whose midpoint is
 * behind the centre plane goes in `far`.
 */
export function project(solid: Solid, cx: number, cy: number, r: number, rx: number, ry: number, rz: number): Projected {
  const pts = solid.vertices.map((v) => {
    const [x, y, z] = rotate(v, rx, ry, rz);
    return { x: cx + x * r, y: cy + y * r, z };
  });
  let near = "";
  let far = "";
  for (const [a, b] of solid.edges) {
    const p = pts[a];
    const q = pts[b];
    const seg = `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    if ((p.z + q.z) / 2 < -0.05) far += seg;
    else near += seg;
  }
  return { near, far, points: [...pts].sort((m, n) => m.z - n.z) };
}

/** A small seeded random generator (mulberry32), so a backdrop is the same on every render. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PolyhedronSpec {
  solid: SolidName;
  /** Centre, canvas pixels on 1920×1080. */
  x: number;
  y: number;
  /** Circumradius, canvas pixels. */
  size: number;
  /** `faint` (most), `ink` (a bolder one), `accent` (an accent wireframe). */
  tone: "faint" | "ink" | "accent";
  /** Mark the near vertices with accent dots. */
  dots?: boolean;
}

/** The slide's own padding (deck.css .uipack-deck-slide): the words sit inside it, the solids outside. */
export const SLIDE_MARGINS = { top: 112, right: 144, bottom: 88, left: 144 } as const;
export type Margins = { top: number; right: number; bottom: number; left: number };

/** How far a solid drifts from its home (`poseAt`), canvas pixels each way. */
export const DRIFT = { x: 26, y: 18 } as const;
/** Clear air kept between a solid at the end of its drift and the words. */
const GAP = 8;

/**
 * A scattered field of solids in the canvas margins, never over a slide's words: each one's circle,
 * its drift and a little air stay outside the box `margins` leaves, and what does not fit runs off
 * the canvas edge. One bolder icosahedron with accent vertices (the top right corner), one accent
 * wireframe (low left), two large faint ones mostly off either side, and the rest small and faint,
 * kept apart from one another.
 */
export function scatter(
  count: number,
  seed = 1,
  width = 1920,
  height = 1080,
  margins: Margins = SLIDE_MARGINS,
): PolyhedronSpec[] {
  const rand = seeded(seed);
  const pick = () => SOLID_NAMES[Math.floor(rand() * SOLID_NAMES.length)];
  // A centre in one margin, as close to the words as its size allows. `along` runs down a side
  // margin, or across the top or bottom one.
  const beside = (side: "left" | "right", size: number, along: number) => {
    const reach = size + DRIFT.x + GAP;
    return { x: side === "left" ? margins.left - reach : width - margins.right + reach, y: along * height };
  };
  const over = (side: "top" | "bottom", size: number, along: number) => {
    const reach = size + DRIFT.y + GAP;
    return { x: along * width, y: side === "top" ? margins.top - reach : height - margins.bottom + reach };
  };
  const out: PolyhedronSpec[] = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      // The bolder one, its near vertices in the accent. A corner has both margins to give, so it
      // sits on the diagonal, its distance from the words' corner covering the drift both ways.
      const size = 64 + rand() * 12;
      const reach = (size + Math.hypot(DRIFT.x, DRIFT.y) + GAP) * Math.SQRT1_2;
      out.push({
        solid: "icosahedron",
        x: width - margins.right + reach,
        y: margins.top - reach,
        size,
        tone: "ink",
        dots: true,
      });
    } else if (i === 1) {
      // The accent wireframe: low on the left.
      const size = 58 + rand() * 18;
      out.push({ solid: pick(), ...beside("left", size, 0.72 + rand() * 0.14), size, tone: "accent" });
    } else if (i < 4) {
      // Two large faint solids, mostly off the canvas: mid right and upper left.
      const right = i === 2;
      const size = 120 + rand() * 50;
      const along = right ? 0.42 + rand() * 0.26 : 0.2 + rand() * 0.2;
      out.push({ solid: pick(), ...beside(right ? "right" : "left", size, along), size, tone: "faint" });
    } else {
      // The rest small and faint, taking the four margins in turn. The first of a few tries that
      // touches no other solid wins; in a crowded margin, the one with the most air.
      const solid = pick();
      const size = 28 + rand() * 38;
      const place = () => {
        const along = 0.04 + rand() * 0.92;
        const side = i % 4;
        if (side === 0) return over("bottom", size, along);
        if (side === 1) return over("top", size, along);
        return beside(side === 2 ? "right" : "left", size, along);
      };
      const air = (at: { x: number; y: number }) =>
        Math.min(...out.map((other) => Math.hypot(other.x - at.x, other.y - at.y) - other.size - size));
      let best = place();
      for (let tries = 0; tries < 12 && air(best) < 2 * DRIFT.x; tries++) {
        const next = place();
        if (air(next) > air(best)) best = next;
      }
      out.push({ solid, ...best, size, tone: "faint" });
    }
  }
  return out;
}

/**
 * Where a solid is at time `t` (seconds): its rotation and a slow drift about its home, both
 * derived from its index so every copy of the backdrop (each slide's layer) agrees at any moment.
 */
export function poseAt(spec: PolyhedronSpec, index: number, t: number) {
  const k = index + 1;
  const speed = 0.12 + ((k * 37) % 11) / 60;
  const dir = k % 2 ? 1 : -1;
  return {
    rx: 0.6 + k * 0.7 + t * speed * 0.8 * dir,
    ry: 0.3 + k * 1.1 + t * speed * dir,
    rz: k * 0.4 + t * speed * 0.35,
    x: spec.x + Math.sin(t * 0.07 + k) * DRIFT.x,
    y: spec.y + Math.cos(t * 0.05 + k * 1.7) * DRIFT.y,
  };
}
