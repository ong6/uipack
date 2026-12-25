// src/deck/polyhedra.ts
var PHI = (1 + Math.sqrt(5)) / 2;
function edgesByLength(vertices) {
  let min = Infinity;
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) min = Math.min(min, d(vertices[i], vertices[j]));
  const out = [];
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) if (d(vertices[i], vertices[j]) < min * 1.01) out.push([i, j]);
  return out;
}
function unit(vertices) {
  const r = Math.max(...vertices.map((v) => Math.hypot(...v)));
  return vertices.map((v) => [v[0] / r, v[1] / r, v[2] / r]);
}
function build(vertices) {
  const v = unit(vertices);
  return { vertices: v, edges: edgesByLength(v) };
}
var signs = [-1, 1];
var SOLIDS = {
  tetrahedron: /* @__PURE__ */ build([
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1]
  ]),
  cube: /* @__PURE__ */ build(signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z])))),
  octahedron: /* @__PURE__ */ build([
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1]
  ]),
  icosahedron: /* @__PURE__ */ build(
    signs.flatMap((a) => signs.flatMap((b) => [[0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]]))
  ),
  dodecahedron: /* @__PURE__ */ build([
    ...signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z]))),
    ...signs.flatMap(
      (a) => signs.flatMap((b) => [[0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [b * PHI, 0, a / PHI]])
    )
  ]),
  // A triangular prism: two triangles and the three edges joining them (not regular, so its edges
  // are listed rather than found by length).
  prism: /* @__PURE__ */ (() => {
    const tri = [0, 1, 2].map((i) => [Math.cos(i * 2 * Math.PI / 3), Math.sin(i * 2 * Math.PI / 3)]);
    const vertices = unit([...tri.map(([x, y]) => [x, y, -0.8]), ...tri.map(([x, y]) => [x, y, 0.8])]);
    const edges = [
      [0, 1],
      [1, 2],
      [2, 0],
      [3, 4],
      [4, 5],
      [5, 3],
      [0, 3],
      [1, 4],
      [2, 5]
    ];
    return { vertices, edges };
  })()
};
var SOLID_NAMES = /* @__PURE__ */ Object.keys(SOLIDS);
function rotate(v, rx, ry, rz) {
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
function project(solid, cx, cy, r, rx, ry, rz) {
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
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var SLIDE_MARGINS = { top: 112, right: 144, bottom: 88, left: 144 };
var DRIFT = { x: 26, y: 18 };
var GAP = 8;
function scatter(count, seed = 1, width = 1920, height = 1080, margins = SLIDE_MARGINS) {
  const rand = seeded(seed);
  const pick = () => SOLID_NAMES[Math.floor(rand() * SOLID_NAMES.length)];
  const beside = (side, size, along) => {
    const reach = size + DRIFT.x + GAP;
    return { x: side === "left" ? margins.left - reach : width - margins.right + reach, y: along * height };
  };
  const over = (side, size, along) => {
    const reach = size + DRIFT.y + GAP;
    return { x: along * width, y: side === "top" ? margins.top - reach : height - margins.bottom + reach };
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      const size = 64 + rand() * 12;
      const reach = (size + Math.hypot(DRIFT.x, DRIFT.y) + GAP) * Math.SQRT1_2;
      out.push({
        solid: "icosahedron",
        x: width - margins.right + reach,
        y: margins.top - reach,
        size,
        tone: "ink",
        dots: true
      });
    } else if (i === 1) {
      const size = 58 + rand() * 18;
      out.push({ solid: pick(), ...beside("left", size, 0.72 + rand() * 0.14), size, tone: "accent" });
    } else if (i < 4) {
      const right = i === 2;
      const size = 120 + rand() * 50;
      const along = right ? 0.42 + rand() * 0.26 : 0.2 + rand() * 0.2;
      out.push({ solid: pick(), ...beside(right ? "right" : "left", size, along), size, tone: "faint" });
    } else {
      const solid = pick();
      const size = 28 + rand() * 38;
      const place = () => {
        const along = 0.04 + rand() * 0.92;
        const side = i % 4;
        if (side === 0) return over("bottom", size, along);
        if (side === 1) return over("top", size, along);
        return beside(side === 2 ? "right" : "left", size, along);
      };
      const air = (at) => Math.min(...out.map((other) => Math.hypot(other.x - at.x, other.y - at.y) - other.size - size));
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
function poseAt(spec, index, t) {
  const k = index + 1;
  const speed = 0.12 + k * 37 % 11 / 60;
  const dir = k % 2 ? 1 : -1;
  return {
    rx: 0.6 + k * 0.7 + t * speed * 0.8 * dir,
    ry: 0.3 + k * 1.1 + t * speed * dir,
    rz: k * 0.4 + t * speed * 0.35,
    x: spec.x + Math.sin(t * 0.07 + k) * DRIFT.x,
    y: spec.y + Math.cos(t * 0.05 + k * 1.7) * DRIFT.y
  };
}
export {
  DRIFT,
  SLIDE_MARGINS,
  SOLIDS,
  SOLID_NAMES,
  poseAt,
  project,
  rotate,
  scatter,
  seeded
};
