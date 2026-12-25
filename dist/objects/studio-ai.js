// src/objects/studio-ai.ts
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
var FLOOR = -1;
var LOOP = 8e3;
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
function baked(geometry, matrix) {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", source.getAttribute("position").clone());
  if (!source.getAttribute("normal")) source.computeVertexNormals();
  out.setAttribute("normal", source.getAttribute("normal").clone());
  if (matrix) out.applyMatrix4(matrix);
  if (source !== geometry) source.dispose();
  geometry.dispose();
  return out;
}
var RoleBatch = class {
  constructor() {
    this.parts = /* @__PURE__ */ new Map();
  }
  add(role, geometry, matrix) {
    if (!this.parts.has(role)) this.parts.set(role, []);
    this.parts.get(role).push(baked(geometry, matrix));
  }
  meshes(materials) {
    const out = [];
    for (const [role, geometries] of this.parts) {
      const merged = mergeGeometries(geometries, false);
      geometries.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingBox();
      merged.computeBoundingSphere();
      out.push(part(merged, role, materials));
    }
    return out;
  }
};
function part(geometry, role, materials) {
  const mesh = new THREE.Mesh(geometry, materials[role]);
  mesh.userData.inkRole = role;
  if (role === "dark") mesh.userData.inkCreases = false;
  return mesh;
}
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function slab(w, h, t, r) {
  return new THREE.ExtrudeGeometry(roundedRect(w, h, r), { depth: t, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -t);
}
function flat(w, h, anchor = "centre") {
  const g = new THREE.PlaneGeometry(w, h);
  if (anchor === "left") g.translate(w / 2, 0, 0);
  if (anchor === "top") g.translate(0, -h / 2, 0);
  return g;
}
var at = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(
  new THREE.Vector3(x, y, z),
  new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
  new THREE.Vector3(1, 1, 1)
);
function ai() {
  const materials = roleMaterials();
  const root = new THREE.Group();
  const laptop = new THREE.Group();
  const BASE_YAW = 0.42;
  laptop.rotation.y = BASE_YAW;
  laptop.position.set(0, 0, 0.05);
  root.add(laptop);
  const batch = new RoleBatch();
  const W = 3, D = 2.05, T = 0.09;
  const deckY = FLOOR + T;
  batch.add("paper", slab(W, D, T, 0.11), at(0, FLOOR, 0, Math.PI / 2));
  const KEY = 0.17, PITCH = 0.2;
  for (let row = 0; row < 5; row++) {
    const z = -0.8 + row * PITCH;
    const depth = row === 0 ? 0.1 : 0.165;
    if (row < 4) {
      for (let col = 0; col < 13; col++)
        batch.add("shade", flat(KEY, depth), at(-1.2 + col * PITCH, deckY + 4e-3, z + (row === 0 ? 0.03 : 0), -Math.PI / 2));
    } else {
      for (const col of [0, 1, 2, 9, 10, 11, 12])
        batch.add("shade", flat(KEY, depth), at(-1.2 + col * PITCH, deckY + 4e-3, z, -Math.PI / 2));
      batch.add("shade", flat(5 * PITCH + KEY, depth), at(-0.1, deckY + 4e-3, z, -Math.PI / 2));
    }
  }
  batch.add("paper", new THREE.ShapeGeometry(roundedRect(1.1, 0.6, 0.05), 4), at(0, deckY + 4e-3, 0.6, -Math.PI / 2));
  const hingeZ = -D / 2 + 0.08, hingeY = deckY + 0.05;
  batch.add("shade", new THREE.CylinderGeometry(0.045, 0.045, 2.3, 16), at(0, hingeY, hingeZ, 0, 0, Math.PI / 2));
  const LID_LEAN = -0.3, LH = 1.95, LT = 0.055;
  const lid = at(0, hingeY, hingeZ + LT / 2, LID_LEAN);
  const onLid = (x, y, z) => lid.clone().multiply(at(x, y, z));
  batch.add("paper", slab(W, LH, LT, 0.11), onLid(0, 0.05 + LH / 2, 0));
  const SX = 2.72, SY0 = 0.2, SY1 = 1.9;
  batch.add("shade", new THREE.ShapeGeometry(roundedRect(SX, SY1 - SY0, 0.035), 3), onLid(0, (SY0 + SY1) / 2, 4e-3));
  const screen = new THREE.Group();
  lid.decompose(screen.position, screen.quaternion, screen.scale);
  laptop.add(screen);
  const S = 0.027;
  const X0 = -1.16;
  batch.add("paper", flat(SX - 0.02, 0.13, "top"), onLid(0, SY1 - 0.01, 7e-3));
  batch.add("dark", flat(0.42, S * 0.75, "left"), onLid(-0.21, SY1 - 0.075, 0.01));
  const chevron = (x, y, z, size = 0.075) => {
    const tip = x + size * Math.cos(0.62);
    for (const side of [1, -1])
      batch.add("dark", flat(size, S * 0.8, "left"), onLid(tip, y, z).multiply(at(0, 0, 0, 0, 0, Math.PI + side * 0.62)));
  };
  const ROW = 0.15;
  const yPrompt = 1.64;
  chevron(X0, yPrompt, 8e-3);
  batch.add("dark", flat(1.12, S, "left"), onLid(X0 + 0.13, yPrompt, 8e-3));
  batch.add("dark", flat(0.5, S, "left"), onLid(X0 + 1.33, yPrompt, 8e-3));
  const lines = [];
  const stroke = (x, y, length, z, tIn, tOut) => {
    const mesh = part(flat(length, S, "left"), "dark", materials);
    mesh.position.set(x, y, z);
    screen.add(mesh);
    lines.push({ mesh, in: tIn, out: tOut });
    return mesh;
  };
  const yReply = yPrompt - 0.18;
  stroke(X0, yReply, 1.95, 8e-3, 700, 7650);
  stroke(X0, yReply - ROW, 1.25, 8e-3, 1e3, 7600);
  const blockTop = yReply - ROW - 0.12, blockH = 0.4;
  const block = part(flat(2.3, blockH, "top"), "paper", materials);
  block.position.set(X0 + 1.15 - 0.04, blockTop, 6e-3);
  screen.add(block);
  stroke(X0 + 0.1, blockTop - 0.1, 0.34, 0.01, 1750, 7550);
  stroke(X0 + 0.54, blockTop - 0.1, 0.92, 0.01, 1950, 7550);
  stroke(X0 + 0.1, blockTop - 0.22, 1.62, 0.01, 2400, 7500);
  stroke(X0 + 0.1, blockTop - 0.32, 0.98, 0.01, 3e3, 7500);
  const yResult = blockTop - blockH - 0.12;
  stroke(X0, yResult, 1.8, 8e-3, 4200, 7400);
  stroke(X0, yResult - ROW, 0.86, 8e-3, 4500, 7350);
  const boxY = SY0 + 0.13;
  batch.add("paper", flat(SX - 0.32, 0.16), onLid(0.02, boxY, 6e-3));
  chevron(X0, boxY, 0.01, 0.06);
  const cursor = part(flat(0.06, 0.11, "left"), "dark", materials);
  cursor.position.set(X0 + 0.11, boxY, 0.01);
  screen.add(cursor);
  const rail = part(flat(0.065, 1), "accent", materials);
  rail.position.set(-1.265, yPrompt, 8e-3);
  screen.add(rail);
  const spans = {
    prompt: [yPrompt, 0.1],
    reply: [yReply - ROW / 2, ROW + 0.1],
    tool: [blockTop - blockH / 2, blockH],
    result: [yResult - ROW / 2, ROW + 0.1],
    waiting: [boxY, 0.16]
  };
  const railPlan = [
    [0, "prompt"],
    [600, "reply"],
    [1600, "tool"],
    [4e3, "result"],
    [5100, "waiting"],
    [7350, "prompt"]
  ];
  const railAt = (t) => {
    let [y, h] = spans.prompt;
    for (let i = 1; i < railPlan.length; i++) {
      const [start, step] = railPlan[i];
      const k = smootherstep(progress(t, start, start + 260));
      if (k <= 0) break;
      const [ty, th] = spans[step];
      y = lerp(y, ty, k);
      h = lerp(h, th, k);
    }
    return [y, h];
  };
  for (const mesh of batch.meshes(materials)) laptop.add(mesh);
  root.userData.style = "ink";
  root.userData.loopDuration = LOOP;
  root.userData.restTime = 3500;
  root.userData.animate = (time) => {
    const t = wrap(time, LOOP);
    laptop.rotation.y = BASE_YAW + 0.07 * Math.sin(t / LOOP * Math.PI * 2);
    for (const line of lines) {
      const k = smootherstep(progress(t, line.in, line.in + 300)) * (1 - smootherstep(progress(t, line.out, line.out + 220)));
      line.mesh.visible = k > 0.03;
      line.mesh.scale.x = Math.max(0.03, k);
    }
    const open = smootherstep(progress(t, 1600, 1800)) * (1 - smootherstep(progress(t, 7500, 7700)));
    block.visible = open > 0.03;
    block.scale.y = Math.max(0.03, open);
    cursor.visible = t % 1e3 < 600;
    const [y, h] = railAt(t);
    rail.position.y = y;
    rail.scale.y = h;
    root.userData.phase = t < 600 ? "prompt" : t < 1600 ? "reply" : t < 4e3 ? "tool-call" : t < 5100 ? "result" : t < 7350 ? "waiting" : "clear";
    root.userData.pose = t / LOOP;
  };
  const look = {
    camera: { projection: "perspective", fov: 30, pitch: 16 },
    framing: { fill: 0.78, maxWidth: 0.9, lift: 0 },
    contactShadow: { spread: 1, opacity: 0.32 }
  };
  root.userData.look = look;
  return root;
}
export {
  ai
};
