// src/objects/studio-reading.ts
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
var FLOOR = -1;
var LOOP = 7200;
var TURN_START = 1500;
var TURN_END = 3900;
var SWAP = 4300;
var POSES = 30;
var clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
var progress = (v, a, b) => clamp((v - a) / (b - a));
var lerp = (a, b, t) => a + (b - a) * t;
var smootherstep = (t) => t * t * t * (t * (t * 6 - 15) + 10);
var wrap = (time, loop) => (time % loop + loop) % loop;
function roleMaterials() {
  const make = (role) => {
    const material = new THREE.MeshBasicMaterial();
    material.userData.inkRole = role;
    return material;
  };
  return { paper: make("paper"), shade: make("shade"), dark: make("dark"), accent: make("accent") };
}
function part(geometry, role, materials) {
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, materials[role]);
  mesh.userData.inkRole = role;
  if (role === "dark") mesh.userData.inkCreases = false;
  return mesh;
}
function baked(geometry) {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", source.getAttribute("position").clone());
  if (!source.getAttribute("normal")) source.computeVertexNormals();
  out.setAttribute("normal", source.getAttribute("normal").clone());
  if (source !== geometry) source.dispose();
  geometry.dispose();
  return out;
}
function merged(geometries, role, materials) {
  const parts = geometries.map(baked);
  const geometry = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());
  return part(geometry, role, materials);
}
var Quads = class {
  constructor() {
    this.positions = [];
    this.ab = new THREE.Vector3();
    this.ac = new THREE.Vector3();
  }
  add(a, b, c, d, facing) {
    const n = this.ab.subVectors(b, a).cross(this.ac.subVectors(c, a));
    const order = n.dot(facing) >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
    for (const p of order) this.positions.push(p.x, p.y, p.z);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    g.computeVertexNormals();
    return g;
  }
};
function prism(profile, depth) {
  return new THREE.ExtrudeGeometry(new THREE.Shape(profile), { depth, bevelEnabled: false, steps: 1 }).translate(
    0,
    0,
    -depth / 2
  );
}
var v2 = (x, y) => new THREE.Vector2(x, y);
var v3 = (x, y, z) => new THREE.Vector3(x, y, z);
var Z = v3(0, 0, 1);
function reading() {
  const materials = roleMaterials();
  const root = new THREE.Group();
  const book = new THREE.Group();
  const BASE_YAW = -0.38;
  book.rotation.y = BASE_YAW;
  book.position.set(0, FLOOR, -0.1);
  root.add(book);
  const PW = 1.4, PH = 1.95, CT = 0.045, BH = 0.15, OVER = 0.05, GAP = 0.03, ALPHA = 0.06;
  const XO = PW + OVER;
  const rawTilt = (x, y) => {
    const dx = x - XO;
    return v2(XO + dx * Math.cos(ALPHA) + y * Math.sin(ALPHA), -dx * Math.sin(ALPHA) + y * Math.cos(ALPHA));
  };
  const shift = rawTilt(0, CT).x;
  const tilt = (x, y, side = 1) => {
    const p = rawTilt(x, y);
    return v2(side * (p.x - shift), p.y);
  };
  const top = (u) => CT + BH * (1 - Math.exp(-u / 0.16)) * (1 - 0.06 * u / PW);
  const surface = (u, side) => {
    const p = tilt(u, top(u), side);
    const q = tilt(u + 1e-4, top(u + 1e-4), side);
    const t = q.sub(p).normalize();
    const n = side > 0 ? v2(-t.y, t.x) : v2(t.y, -t.x);
    return { p, n };
  };
  const hinge = tilt(0, CT);
  const shade = [], paper = [], ink = [];
  const blockU = Array.from({ length: 29 }, (_, i) => PW * (i / 28) ** 1.6);
  for (const side of [1, -1]) {
    const cover = [tilt(GAP, 0, side), tilt(XO, 0, side), tilt(XO, CT, side), tilt(GAP, CT, side)];
    shade.push(prism(cover, PH + 2 * OVER));
    const block = [tilt(0, CT, side), ...blockU.slice(1).map((u) => tilt(u, top(u), side)), tilt(PW, CT, side)];
    paper.push(prism(block, PH));
  }
  const sTop = tilt(GAP, CT), sLow = tilt(GAP, 0);
  const spine = [sTop, sLow];
  for (let i = 1; i < 12; i++) {
    const a = i / 12 * Math.PI;
    spine.push(v2(sLow.x * Math.cos(a), sLow.y * (1 - Math.sin(a)) + 2e-3 * Math.sin(a)));
  }
  spine.push(v2(-sLow.x, sLow.y), v2(-sTop.x, sTop.y));
  shade.push(prism(spine, PH + 2 * OVER));
  const LINE = 0.011;
  const tailLines = new Quads();
  for (const side of [1, -1])
    for (const f of [0.36, 0.7]) {
      const pts = Array.from({ length: 21 }, (_, i) => {
        const u = 0.03 + (PW - 0.03) * (i / 20) ** 1.4;
        return tilt(u, CT + (top(u) - CT) * f, side);
      });
      const z = PH / 2 + 2e-3;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = pts[i + 1].clone().sub(pts[i]).normalize();
        const n = v2(-d.y, d.x).multiplyScalar(LINE / 2);
        tailLines.add(
          v3(pts[i].x - n.x, pts[i].y - n.y, z),
          v3(pts[i + 1].x - n.x, pts[i + 1].y - n.y, z),
          v3(pts[i + 1].x + n.x, pts[i + 1].y + n.y, z),
          v3(pts[i].x + n.x, pts[i].y + n.y, z),
          Z
        );
      }
      const h = CT + (top(PW) - CT) * f;
      const a = tilt(PW + 2e-3, h - LINE / 2, side), b = tilt(PW + 2e-3, h + LINE / 2, side);
      const out = tilt(PW + 1, h, side).sub(tilt(PW, h, side));
      const zEnd = PH / 2 - 4e-3;
      tailLines.add(v3(a.x, a.y, -zEnd), v3(a.x, a.y, zEnd), v3(b.x, b.y, zEnd), v3(b.x, b.y, -zEnd), v3(out.x, out.y, 0));
    }
  ink.push(tailLines.geometry());
  const S = 0.03;
  const ROW_PITCH = 0.185, ROW0 = -0.66;
  const U0 = 0.2, U1 = PW - 0.15;
  const textU = (share, side) => side > 0 ? lerp(U0, U1, share) : lerp(U1, U0, share);
  const layouts = {
    left: [[0, 0.5], null, [0, 1], [0, 1], [0, 1], [0, 0.62], [0.08, 1], [0, 1]],
    right: [
      [0, 1],
      [0, 1],
      [0, 0.7],
      [0.08, 1],
      [0, 1],
      [0, 1],
      [0, 0.45],
      [0.08, 1]
    ]
  };
  const GRID_U = Array.from({ length: 13 }, (_, k) => U0 + (U1 - U0) * (k / 12) ** 1.6);
  const strokeAlong = (quads, at, from, to, grid, z, lift, width) => {
    const lo = Math.min(from, to), hi = Math.max(from, to);
    const xs = [lo, ...grid.filter((x) => x > lo + 1e-4 && x < hi - 1e-4), hi];
    let prev = at(xs[0]);
    for (let i = 1; i < xs.length; i++) {
      const next = at(xs[i]);
      const p0 = prev.p.clone().addScaledVector(prev.n, lift), p1 = next.p.clone().addScaledVector(next.n, lift);
      const facing = v3(prev.n.x + next.n.x, prev.n.y + next.n.y, 0);
      quads.add(
        v3(p0.x, p0.y, z - width / 2),
        v3(p1.x, p1.y, z - width / 2),
        v3(p1.x, p1.y, z + width / 2),
        v3(p0.x, p0.y, z + width / 2),
        facing
      );
      prev = next;
    }
  };
  const pageText = new Quads();
  for (const side of [1, -1]) {
    const layout = layouts[side > 0 ? "right" : "left"];
    layout.forEach((span, row) => {
      if (!span) return;
      const z = ROW0 + row * ROW_PITCH;
      const width = side < 0 && row === 0 ? S * 1.35 : S;
      const [a, b] = span.map((k) => textU(k, side));
      strokeAlong(pageText, (u) => surface(u, side), a, b, GRID_U, z, 4e-3, width);
    });
  }
  ink.push(pageText.geometry());
  const ribbon = ribbonGeometry(
    [
      v3(0, hinge.y - 4e-3, PH / 2 - 0.35),
      v3(0, hinge.y - 4e-3, PH / 2 + 0.01),
      v3(0.012, hinge.y - 0.025, PH / 2 + OVER + 0.05),
      v3(0.045, 0.045, PH / 2 + OVER + 0.16),
      v3(0.11, 6e-3, PH / 2 + OVER + 0.32),
      v3(0.3, 6e-3, PH / 2 + OVER + 0.47),
      v3(0.56, 6e-3, PH / 2 + OVER + 0.52)
    ],
    0.085,
    0.01
  );
  book.add(merged(shade, "shade", materials), merged(paper, "paper", materials), merged(ink, "dark", materials));
  book.add(part(ribbon, "accent", materials));
  const dense = Array.from({ length: 401 }, (_, i) => PW * (i / 400) ** 1.6);
  const arc = [0];
  for (let i = 1; i < dense.length; i++) arc.push(arc[i - 1] + surface(dense[i], 1).p.distanceTo(surface(dense[i - 1], 1).p));
  const L = arc[arc.length - 1];
  const arcAt = (u) => {
    let i = 1;
    while (i < dense.length - 1 && dense[i] < u) i++;
    return lerp(arc[i - 1], arc[i], (u - dense[i - 1]) / (dense[i] - dense[i - 1]));
  };
  const angleAt = (s2) => {
    let i = 1;
    while (i < arc.length - 1 && arc[i] < s2) i++;
    const u = lerp(dense[i - 1], dense[i], (s2 - arc[i - 1]) / Math.max(1e-9, arc[i] - arc[i - 1]));
    const { n } = surface(u, 1);
    return Math.atan2(-n.x, n.y);
  };
  const lead = (q) => 1.45 * Math.sin(Math.PI * q) * (1 - 1.6 * q);
  const LIFT = 8e-3, TH = 4e-3;
  const SAMPLES = 30;
  const s = Array.from({ length: SAMPLES + 1 }, (_, j) => L * (j / SAMPLES) ** 1.35);
  const phis = s.map(angleAt);
  const poseAt = (q) => {
    const a = s.map((x, j) => lerp(phis[j], Math.PI - phis[j], q) + lead(q) * (x / L) ** 1.2);
    const p = [v2(0, 0)];
    for (let j = 1; j <= SAMPLES; j++) {
      const mid = (a[j - 1] + a[j]) / 2, ds = s[j] - s[j - 1];
      p.push(p[j - 1].clone().add(v2(Math.cos(mid) * ds, Math.sin(mid) * ds)));
    }
    const n = a.map((angle) => v2(-Math.sin(angle), Math.cos(angle)));
    const at = (x) => {
      let j = 1;
      while (j < SAMPLES && s[j] < x) j++;
      const k = (x - s[j - 1]) / (s[j] - s[j - 1]);
      return { p: p[j - 1].clone().lerp(p[j], k), n: n[j - 1].clone().lerp(n[j], k).normalize() };
    };
    return { p, n, at, chord: Math.atan2(p[SAMPLES].y, p[SAMPLES].x) };
  };
  const pivot = v2(hinge.x, hinge.y + LIFT);
  const GRID_S = GRID_U.map(arcAt);
  const poses = [], chords = [];
  for (let k = 0; k < POSES; k++) {
    const q = k / (POSES - 1);
    const { p, n, at, chord } = poseAt(q);
    chords.push(chord);
    const sheet = sheetGeometry(p, n, TH, PH - 8e-3);
    const text = new Quads();
    for (const [face, layout] of [
      [1, layouts.right],
      [-1, layouts.left]
    ])
      layout.forEach((span, row) => {
        if (!span) return;
        const z = ROW0 + row * ROW_PITCH;
        const width = face < 0 && row === 0 ? S * 1.35 : S;
        const [a, b] = span.map((share) => arcAt(textU(share, face)));
        const front = (x) => {
          const point = at(x);
          return { p: point.p, n: point.n.multiplyScalar(face) };
        };
        strokeAlong(text, front, a, b, GRID_S, z, TH / 2 + 4e-3, width);
      });
    const group = new THREE.Group();
    group.position.set(pivot.x, pivot.y, 0);
    group.add(part(sheet, "paper", materials), part(text.geometry(), "dark", materials));
    group.visible = k === 0;
    book.add(group);
    poses.push(group);
  }
  root.userData.style = "ink";
  root.userData.loopDuration = LOOP;
  root.userData.restTime = 3100;
  root.userData.animate = (time) => {
    const t = wrap(time, LOOP);
    book.rotation.y = BASE_YAW + 0.06 * Math.sin(t / LOOP * Math.PI * 2);
    const q = t >= TURN_START && t < SWAP ? smootherstep(progress(t, TURN_START, TURN_END)) : 0;
    const index = q < 0.5 ? Math.floor(q * (POSES - 1)) : Math.ceil(q * (POSES - 1));
    const chord = poseAt(q).chord;
    poses.forEach((pose, k) => {
      pose.visible = k === index;
      pose.rotation.z = chord - chords[k];
    });
    root.userData.phase = t < TURN_START ? "read" : t < TURN_END ? "turn-page" : t < SWAP ? "settle-page" : "read";
    root.userData.pose = t / LOOP;
  };
  const look = {
    camera: { projection: "perspective", fov: 30, pitch: 34 },
    framing: { fill: 0.78, maxWidth: 0.9, lift: 0 },
    contactShadow: { spread: 1, opacity: 0.32 }
  };
  root.userData.look = look;
  return root;
}
function sheetGeometry(p, n, thickness, depth) {
  const quads = new Quads();
  const z0 = -depth / 2, z1 = depth / 2;
  const f = p.map((pt, j) => pt.clone().addScaledVector(n[j], thickness / 2));
  const b = p.map((pt, j) => pt.clone().addScaledVector(n[j], -thickness / 2));
  const P = (q, z) => v3(q.x, q.y, z);
  for (let j = 0; j < p.length - 1; j++) {
    const out = v3(n[j].x + n[j + 1].x, n[j].y + n[j + 1].y, 0);
    quads.add(P(f[j], z0), P(f[j + 1], z0), P(f[j + 1], z1), P(f[j], z1), out);
    quads.add(P(b[j], z0), P(b[j + 1], z0), P(b[j + 1], z1), P(b[j], z1), out.clone().negate());
    quads.add(P(f[j], z0), P(f[j + 1], z0), P(b[j + 1], z0), P(b[j], z0), v3(0, 0, -1));
    quads.add(P(f[j], z1), P(f[j + 1], z1), P(b[j + 1], z1), P(b[j], z1), Z);
  }
  const last = p.length - 1;
  const ahead = p[last].clone().sub(p[last - 1]), behind = p[0].clone().sub(p[1]);
  quads.add(P(f[last], z0), P(b[last], z0), P(b[last], z1), P(f[last], z1), v3(ahead.x, ahead.y, 0));
  quads.add(P(f[0], z0), P(b[0], z0), P(b[0], z1), P(f[0], z1), v3(behind.x, behind.y, 0));
  return quads.geometry();
}
function ribbonGeometry(points, width, thickness) {
  const curve = new THREE.CatmullRomCurve3(points);
  const N = 44;
  const up = v3(0, 1, 0);
  const tail = 0.12 / curve.getLength();
  const ringAt = (u) => {
    const c = curve.getPointAt(u);
    c.y = Math.max(c.y, thickness / 2 + 1e-3);
    const t = curve.getTangentAt(u);
    const side = t.clone().cross(up).normalize();
    const normal = side.clone().cross(t).normalize();
    return [-1, 0, 1].flatMap(
      (k) => [1, -1].map(
        (f) => c.clone().addScaledVector(side, k * width / 2).addScaledVector(normal, f * thickness / 2)
      )
    );
  };
  const rings = [];
  for (let i = 0; i < N; i++) rings.push(ringAt((1 - tail) * i / (N - 1)));
  const end = ringAt(1), notch = ringAt(1 - tail / 2);
  rings.push([end[0], end[1], notch[2], notch[3], end[4], end[5]]);
  const quads = new Quads();
  const centre = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const a = rings[i], b = rings[i + 1];
    const normal = a[2].clone().sub(a[3]);
    const side = a[4].clone().sub(a[0]);
    quads.add(a[0], b[0], b[2], a[2], normal);
    quads.add(a[2], b[2], b[4], a[4], normal);
    quads.add(a[1], b[1], b[3], a[3], normal.clone().negate());
    quads.add(a[3], b[3], b[5], a[5], normal.clone().negate());
    quads.add(a[0], b[0], b[1], a[1], side.clone().negate());
    quads.add(a[4], b[4], b[5], a[5], side);
  }
  const first = rings[0], last = rings[N];
  const back = curve.getTangentAt(0).negate();
  quads.add(first[0], first[2], first[3], first[1], back);
  quads.add(first[2], first[4], first[5], first[3], back);
  const ahead = curve.getTangentAt(1);
  quads.add(last[0], last[2], last[3], last[1], ahead.clone().add(centre.subVectors(last[0], last[2]).normalize()));
  quads.add(last[2], last[4], last[5], last[3], ahead.clone().add(centre.subVectors(last[4], last[2]).normalize()));
  return quads.geometry();
}
export {
  reading
};
