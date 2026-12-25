// src/objects/ink.ts
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
var inkRoles = ["paper", "shade", "dark", "accent"];
var INK_BUILD_PALETTE = { paper: 15986663, ink: 2695967, muted: 8746862, accent: 2313890 };
var INK_WIDTHS = { silhouette: 2, crease: 1.1, accentCrease: 1 };
var INK_DARK_WIDTH = 0.75;
var srgb = (hex) => new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
var towardInk = (paper, ink, amount) => {
  const channel = (shift) => {
    const from = paper >> shift & 255;
    return Math.round(from + ((ink >> shift & 255) - from) * amount) << shift;
  };
  return srgb(channel(16) | channel(8) | channel(0));
};
var luminance = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
var InkTones = class {
  constructor() {
    this.fill = {
      paper: new THREE.Color(),
      shade: new THREE.Color(),
      dark: new THREE.Color(),
      accent: new THREE.Color()
    };
    /** Lines on paper and shade faces, and every silhouette. */
    this.line = new THREE.Color();
    /** Creases drawn on a filled part (accent, dark): the paper tone, so they show. */
    this.lineOnFill = new THREE.Color();
    this.shadow = new THREE.Color();
    this.shadowOpacity = 0.1;
    this.dark = false;
  }
  /** Every line width is multiplied by this. */
  get width() {
    return this.dark ? INK_DARK_WIDTH : 1;
  }
  apply(colors) {
    const paper = srgb(colors.paper), ink = srgb(colors.ink), accent = srgb(colors.accent);
    this.dark = luminance(paper) < luminance(ink);
    const face = colors.face === void 0 ? towardInk(colors.paper, colors.ink, 0.08) : srgb(colors.face);
    this.fill.paper.copy(this.dark ? face : paper);
    this.fill.shade.copy(this.dark ? paper : paper.clone().lerp(ink, 0.13));
    this.fill.dark.copy(ink);
    this.fill.accent.copy(accent);
    this.line.copy(ink);
    this.lineOnFill.copy(paper);
    this.shadow.copy(ink);
    this.shadowOpacity = this.dark ? 0.14 : 0.1;
  }
};
var fillVertex = (
  /* glsl */
  `
  #ifdef USE_PRINT
    varying vec2 vUv;
  #endif
  void main() {
    vec4 p = vec4( position, 1.0 );
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    #ifdef USE_PRINT
      vUv = uv;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }`
);
var fillFragment = (
  /* glsl */
  `
  uniform vec3 color;
  #ifdef USE_PRINT
    uniform sampler2D printMap;
    uniform vec3 printInk;
    varying vec2 vUv;
  #endif
  void main() {
    vec3 tone = color;
    #ifdef USE_PRINT
      tone = mix( tone, printInk, texture2D( printMap, vUv ).a );
    #endif
    gl_FragColor = vec4( tone, 1.0 );
    #include <colorspace_fragment>
  }`
);
var hullVertex = (
  /* glsl */
  `
  attribute vec3 smoothNormal;
  uniform vec2 resolution;
  uniform float width;
  void main() {
    mat4 model = modelMatrix;
    #ifdef USE_INSTANCING
      model = modelMatrix * instanceMatrix;
    #endif
    mat3 basis = mat3( model );
    if ( abs( determinant( basis ) ) < 1e-12 ) {
      gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
      return;
    }
    vec4 clip = projectionMatrix * viewMatrix * model * vec4( position, 1.0 );
    vec3 normalView = normalize( mat3( viewMatrix ) * normalize( basis * smoothNormal ) );
    vec2 dir = ( projectionMatrix * vec4( normalView, 0.0 ) ).xy * resolution;
    float len = length( dir );
    dir = len > 1e-6 ? dir / len : vec2( 0.0 );
    clip.xy += dir * width * 2.0 / resolution * clip.w;
    gl_Position = clip;
  }`
);
var solidFragment = (
  /* glsl */
  `
  uniform vec3 color;
  void main() {
    gl_FragColor = vec4( color, 1.0 );
    #include <colorspace_fragment>
  }`
);
var shadowFragment = (
  /* glsl */
  `
  uniform vec3 color;
  uniform float opacity;
  varying vec2 vUv;
  void main() {
    float r = length( vUv - 0.5 ) * 2.0;
    gl_FragColor = vec4( color, ( 1.0 - smoothstep( 0.52, 0.56, r ) ) * opacity );
    #include <colorspace_fragment>
  }`
);
var smoothCache = /* @__PURE__ */ new WeakMap();
function smoothNormals(geometry) {
  const cached = smoothCache.get(geometry);
  if (cached) return cached;
  const position = geometry.getAttribute("position");
  if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal");
  const sums = /* @__PURE__ */ new Map();
  const keys = new Array(position.count);
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const k = `${Math.round(position.getX(i) * 1e4)},${Math.round(position.getY(i) * 1e4)},${Math.round(position.getZ(i) * 1e4)}`;
    keys[i] = k;
    const sum = sums.get(k);
    n.fromBufferAttribute(normal, i);
    if (sum) sum.add(n);
    else sums.set(k, n.clone());
  }
  const out = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const s = sums.get(keys[i]);
    const length = s.length() || 1;
    out[i * 3] = s.x / length;
    out[i * 3 + 1] = s.y / length;
    out[i * 3 + 2] = s.z / length;
  }
  const attribute = new THREE.BufferAttribute(out, 3);
  smoothCache.set(geometry, attribute);
  return attribute;
}
function withSmoothNormals(geometry) {
  if (!geometry.getAttribute("smoothNormal")) geometry.setAttribute("smoothNormal", smoothNormals(geometry));
  return geometry;
}
function roundedBoxEdges(geometry) {
  const { width, height, depth, radius } = geometry.parameters;
  const inset = 2 * radius * (1 - Math.SQRT1_2);
  const box = new THREE.BoxGeometry(width - inset, height - inset, depth - inset);
  const edges = new THREE.EdgesGeometry(box);
  box.dispose();
  return edges;
}
var edgeCache = /* @__PURE__ */ new WeakMap();
function creaseEdges(geometry) {
  if (edgeCache.has(geometry)) return edgeCache.get(geometry);
  const edges = geometry.type === "RoundedBoxGeometry" ? roundedBoxEdges(geometry) : geometry.type === "SphereGeometry" || geometry.type === "TubeGeometry" || geometry.type === "TorusGeometry" ? null : new THREE.EdgesGeometry(geometry, 65);
  edgeCache.set(geometry, edges && edges.getAttribute("position").count > 0 ? edges : null);
  return edgeCache.get(geometry);
}
var CREASE_MIN_RADIUS = 0.05;
function takesCreases(geometry, matrix) {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere.radius * matrix.getMaxScaleOnAxis() >= CREASE_MIN_RADIUS;
}
var scratch = new THREE.Vector3();
function pushEdges(out, edges, matrix) {
  const position = edges.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    scratch.fromBufferAttribute(position, i).applyMatrix4(matrix);
    out.push(scratch.x, scratch.y, scratch.z);
  }
}
function baked(geometry, matrix) {
  const out = new THREE.BufferGeometry();
  const position = geometry.getAttribute("position").clone();
  const smooth = smoothNormals(geometry).clone();
  out.setAttribute("position", position);
  out.setAttribute("smoothNormal", smooth);
  if (geometry.index) out.setIndex(geometry.index.clone());
  else out.setIndex(Array.from({ length: position.count }, (_, i) => i));
  position.applyMatrix4(matrix);
  smooth.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(matrix));
  return out;
}
function segmentsOf(line) {
  const position = line.geometry.getAttribute("position");
  const points = [];
  const at = (i) => [position.getX(i), position.getY(i), position.getZ(i)];
  if (line.isLineSegments) {
    for (let i = 0; i + 1 < position.count; i += 2) points.push(...at(i), ...at(i + 1));
  } else {
    for (let i = 0; i + 1 < position.count; i++) points.push(...at(i), ...at(i + 1));
    if (line.isLineLoop && position.count > 2) points.push(...at(position.count - 1), ...at(0));
  }
  return points;
}
function inkRoleOf(mesh, material) {
  const tagged = mesh.userData.inkRole ?? material?.userData.inkRole;
  if (tagged && inkRoles.includes(tagged)) return tagged;
  if (mesh.userData.glow) return "dark";
  const color = material?.color;
  if (!color) return "paper";
  if (color.getHex() === INK_BUILD_PALETTE.accent) return "accent";
  return luminance(color) < 0.08 ? "shade" : "paper";
}
function snapshot(root) {
  const shots = /* @__PURE__ */ new Map();
  root.traverse((item) => {
    item.updateMatrix();
    const mesh = item;
    const values = [...item.matrix.elements, item.visible ? 1 : 0, mesh.geometry?.drawRange.count ?? 0];
    if (mesh.isInstancedMesh) values.push(...mesh.instanceMatrix.array);
    shots.set(item, values);
  });
  return shots;
}
var differs = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 1e-6);
function movingNodes(root) {
  const animate = root.userData.animate;
  const moving = /* @__PURE__ */ new Set();
  if (!animate) return moving;
  const restTime = root.userData.restTime ?? 0;
  const span = root.userData.loopDuration ?? root.userData.playDuration ?? 6e3;
  animate(restTime);
  const base = snapshot(root);
  for (let i = 0; i < 24; i++) {
    animate((i + 0.37) / 24 * span);
    for (const [item, values] of snapshot(root)) {
      const was = base.get(item);
      if (was && differs(was, values)) moving.add(item);
    }
  }
  animate(restTime);
  return moving;
}
function inkify(root, colors = INK_BUILD_PALETTE) {
  const tones = new InkTones();
  tones.apply(colors);
  const resolution = { value: new THREE.Vector2(1, 1) };
  const moving = movingNodes(root);
  root.updateMatrixWorld(true);
  const fills = /* @__PURE__ */ new Map();
  const fillFor = (role, print) => {
    const key = `${role}:${print?.uuid ?? ""}`;
    let material = fills.get(key);
    if (!material) {
      material = new THREE.ShaderMaterial({
        name: `ink-fill-${role}`,
        uniforms: {
          color: { value: tones.fill[role] },
          ...print ? { printMap: { value: print }, printInk: { value: tones.line } } : {}
        },
        defines: print ? { USE_PRINT: "" } : {},
        vertexShader: fillVertex,
        fragmentShader: fillFragment,
        // Faces sit a hair behind their own crease lines, so lines never z-fight them.
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      });
      fills.set(key, material);
    }
    return material;
  };
  const hull = new THREE.ShaderMaterial({
    name: "ink-silhouette",
    uniforms: { color: { value: tones.line }, width: { value: INK_WIDTHS.silhouette * tones.width }, resolution },
    vertexShader: hullVertex,
    fragmentShader: solidFragment,
    side: THREE.BackSide
  });
  const lineMaterials = [];
  const lineFor = (color, width) => {
    const known = lineMaterials.find((line) => line.color === color && line.width === width);
    if (known) return known.material;
    const material = new LineMaterial({ linewidth: width * tones.width, worldUnits: false });
    material.name = "ink-line";
    material.uniforms.diffuse.value = color;
    material.uniforms.resolution = resolution;
    lineMaterials.push({ material, color, width });
    return material;
  };
  const creaseFor = (role) => role === "accent" || role === "dark" ? lineFor(tones.lineOnFill, INK_WIDTHS.accentCrease) : lineFor(tones.line, INK_WIDTHS.crease);
  const lineColorFor = (role) => role === "accent" ? tones.fill.accent : role === "paper" ? tones.fill.paper : role === "shade" ? tones.fill.shade : tones.line;
  const addHull = (parent, geometry, instances) => {
    const mesh = instances ? new THREE.InstancedMesh(geometry, hull, instances.count) : new THREE.Mesh(geometry, hull);
    if (instances) {
      mesh.instanceMatrix = instances.instanceMatrix;
      mesh.frustumCulled = false;
    }
    mesh.name = "ink-silhouette";
    mesh.userData.frameIgnore = true;
    parent.add(mesh);
  };
  const addLines = (parent, positions, material) => {
    if (positions.length < 6) return;
    const lines2 = new LineSegments2(new LineSegmentsGeometry().setPositions(positions), material);
    lines2.name = "ink-crease";
    lines2.userData.frameIgnore = true;
    parent.add(lines2);
  };
  const meshes = [], shadows = [], lines = [];
  root.traverse((item) => {
    if (item.isLine) lines.push(item);
    else if (item.isMesh) {
      if (item.name === "contact-shadow") shadows.push(item);
      else if (!item.userData.frameIgnore) meshes.push(item);
    }
  });
  const retired = { materials: /* @__PURE__ */ new Set(), geometries: /* @__PURE__ */ new Set() };
  const retire = (object) => {
    for (const m of Array.isArray(object.material) ? object.material : [object.material]) retired.materials.add(m);
    retired.geometries.add(object.geometry);
  };
  for (const shadow of shadows) {
    const source = shadow.material;
    const material = new THREE.ShaderMaterial({
      name: "ink-shadow",
      uniforms: { color: { value: tones.shadow }, opacity: { value: 0 } },
      vertexShader: (
        /* glsl */
        `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`
      ),
      fragmentShader: shadowFragment,
      transparent: true,
      depthWrite: false
    });
    material.opacity = source.opacity;
    shadow.onBeforeRender = () => {
      material.uniforms.opacity.value = tones.shadowOpacity * (material.opacity / 0.5);
    };
    retire(shadow);
    retired.geometries.delete(shadow.geometry);
    shadow.material = material;
  }
  for (const line of lines) {
    const material = line.material;
    const role = line.userData.inkRole ?? (material.color?.getHex() === INK_BUILD_PALETTE.accent ? "accent" : void 0);
    const fat = new LineSegments2(
      new LineSegmentsGeometry().setPositions(segmentsOf(line)),
      lineFor(lineColorFor(role), line.userData.inkWidth ?? INK_WIDTHS.crease)
    );
    fat.name = line.name || "ink-line";
    fat.position.copy(line.position);
    fat.quaternion.copy(line.quaternion);
    fat.scale.copy(line.scale);
    fat.visible = line.visible;
    fat.userData = { ...line.userData, frameIgnore: true };
    const parent = line.parent;
    parent.add(fat);
    parent.remove(line);
    retire(line);
  }
  const rigidOf = (mesh) => {
    let p = mesh.parent;
    while (p !== root && !moving.has(p)) p = p.parent;
    return p;
  };
  const buckets = /* @__PURE__ */ new Map();
  const bucket = (group, role) => {
    let roles = buckets.get(group);
    if (!roles) buckets.set(group, roles = /* @__PURE__ */ new Map());
    let entry = roles.get(role);
    if (!entry) roles.set(role, entry = { geometries: [], edges: [] });
    return entry;
  };
  const toGroup = new THREE.Matrix4(), instance = new THREE.Matrix4(), identity = new THREE.Matrix4();
  const rigid = new Map(meshes.map((mesh) => [mesh, rigidOf(mesh)]));
  for (const mesh of meshes) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const roles = materials.map((m) => inkRoleOf(mesh, m));
    const prints = materials.map((m) => m.userData.inkPrint);
    const instanced = mesh.isInstancedMesh ? mesh : void 0;
    const role = roles.find((_, i) => !prints[i]) ?? roles[0];
    if (!mesh.visible && !moving.has(mesh)) {
      mesh.parent?.remove(mesh);
      retire(mesh);
      continue;
    }
    if (moving.has(mesh) || materials.length > 1 || prints[0] || mesh.children.length > 0) {
      retire(mesh);
      retired.geometries.delete(mesh.geometry);
      mesh.material = materials.length > 1 ? roles.map((r, i) => fillFor(r, prints[i])) : fillFor(roles[0], prints[0]);
      addHull(mesh, withSmoothNormals(mesh.geometry), instanced);
      const edges2 = !instanced && mesh.userData.inkCreases !== false && takesCreases(mesh.geometry, mesh.matrixWorld) ? creaseEdges(mesh.geometry) : null;
      if (edges2) {
        const positions = [];
        pushEdges(positions, edges2, identity);
        addLines(mesh, positions, creaseFor(role));
      }
      continue;
    }
    const group = rigid.get(mesh);
    toGroup.copy(group.matrixWorld).invert().multiply(mesh.matrixWorld);
    const target = bucket(group, role);
    const edges = mesh.userData.inkCreases === false ? null : creaseEdges(mesh.geometry);
    for (let i = 0; i < (instanced ? instanced.count : 1); i++) {
      const matrix = toGroup.clone();
      if (instanced) matrix.multiply(instanced.getMatrixAt(i, instance));
      target.geometries.push(baked(mesh.geometry, matrix));
      if (edges && takesCreases(mesh.geometry, matrix)) pushEdges(target.edges, edges, matrix);
    }
    mesh.parent.remove(mesh);
    retire(mesh);
  }
  for (const [group, roles] of buckets)
    for (const [role, { geometries, edges }] of roles) {
      const merged = mergeGeometries(geometries, false);
      geometries.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingBox();
      merged.computeBoundingSphere();
      const fill = new THREE.Mesh(merged, fillFor(role));
      fill.name = `ink-${role}`;
      fill.userData.inkRole = role;
      group.add(fill);
      addHull(fill, merged);
      addLines(fill, edges, creaseFor(role));
    }
  const inUse = /* @__PURE__ */ new Set();
  root.traverse((item) => {
    const drawable = item;
    if (drawable.geometry) inUse.add(drawable.geometry);
    for (const m of Array.isArray(drawable.material) ? drawable.material : drawable.material ? [drawable.material] : [])
      inUse.add(m);
  });
  retired.geometries.forEach((g) => !inUse.has(g) && g.dispose());
  retired.materials.forEach((m) => !inUse.has(m) && m.dispose());
  root.userData.ink = true;
  return {
    setSize: (width, height) => resolution.value.set(Math.max(1, width), Math.max(1, height)),
    setColors: (next) => {
      tones.apply(next);
      hull.uniforms.width.value = INK_WIDTHS.silhouette * tones.width;
      for (const { material, width } of lineMaterials) material.linewidth = width * tones.width;
    }
  };
}
var probeContext;
function cssColor(value, fallback) {
  if (!value) return fallback;
  probeContext ?? (probeContext = document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
  if (probeContext) {
    probeContext.clearRect(0, 0, 1, 1);
    probeContext.fillStyle = "black";
    probeContext.fillStyle = value;
    probeContext.fillRect(0, 0, 1, 1);
    const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data;
    return r << 16 | g << 8 | b;
  }
  const rgb = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(value);
  return rgb ? Math.round(+rgb[1]) << 16 | Math.round(+rgb[2]) << 8 | Math.round(+rgb[3]) : fallback;
}
function readInkColors(element) {
  const probe = document.createElement("span");
  probe.hidden = true;
  probe.style.setProperty("transition", "none", "important");
  element.append(probe);
  const read = (name, fallback) => {
    probe.style.color = `var(${name})`;
    return cssColor(getComputedStyle(probe).color, fallback);
  };
  const colors = {
    paper: read("--object-paper", INK_BUILD_PALETTE.paper),
    ink: read("--object-ink", INK_BUILD_PALETTE.ink),
    accent: read("--object-accent", INK_BUILD_PALETTE.accent),
    face: read("--object-face", INK_BUILD_PALETTE.paper)
  };
  probe.remove();
  return colors;
}
export {
  INK_BUILD_PALETTE,
  INK_DARK_WIDTH,
  INK_WIDTHS,
  inkRoleOf,
  inkRoles,
  inkify,
  readInkColors
};
