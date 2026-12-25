// src/objects/look.ts
import * as THREE from "three";
function resolveLook(look) {
  const shadow = look?.contactShadow;
  return {
    framing: look?.framing === false ? false : { fill: 0.62, maxWidth: 0.78, lift: 0.02, sample: "loop", ...look?.framing },
    camera: { projection: "perspective", fov: 30, pitch: 0, yaw: 0, ...look?.camera },
    contactShadow: shadow ? { opacity: 0.42, spread: 1.3, ...shadow === true ? {} : shadow } : false
  };
}
function contactShadow(width, depth, options = {}) {
  const { opacity = 0.42, x = 0, y = 0, z = 0 } = options;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(width, depth, 1);
  mesh.position.set(x, y, z);
  mesh.renderOrder = -1;
  mesh.name = "contact-shadow";
  mesh.userData.frameIgnore = true;
  return mesh;
}
function addContactShadow(object, options) {
  object.updateMatrixWorld(true);
  const toLocal = object.matrixWorld.clone().invert();
  const box = new THREE.Box3();
  eachSubjectPoint(object, (point2) => box.expandByPoint(point2.applyMatrix4(toLocal)));
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
  const footprint = Math.max(size.x, size.z, 0.2);
  const shadow = contactShadow(
    Math.max(size.x, footprint * 0.5) * options.spread,
    Math.max(size.z, footprint * 0.5) * options.spread,
    { opacity: options.opacity, x: centre.x, y: (options.y ?? box.min.y) + 3e-3, z: centre.z }
  );
  object.add(shadow);
  return shadow;
}
var POINTS_PER_POSE = 3e3;
var MIN_POINTS_PER_MESH = 48;
var point = new THREE.Vector3();
function framedParts(object) {
  const parts = [];
  object.traverseVisible((item) => {
    if (item.userData.frameIgnore) return;
    const mesh = item;
    const position = mesh.geometry?.getAttribute("position");
    if (!position || !(mesh.isMesh || item.isLine)) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.every((m) => !m || !m.visible || m.opacity === 0)) return;
    parts.push({ mesh, position });
  });
  return parts;
}
function eachSubjectPoint(object, visit) {
  const parts = framedParts(object);
  const total = parts.reduce((sum, part) => sum + part.position.count, 0);
  for (const { mesh, position } of parts) {
    const allowed = Math.max(Math.min(position.count, MIN_POINTS_PER_MESH), POINTS_PER_POSE * position.count / total);
    const stride = Math.max(1, Math.ceil(position.count / allowed));
    for (let i = 0; i < position.count; i += stride) {
      if (mesh.isMesh) mesh.getVertexPosition(i, point);
      else point.fromBufferAttribute(position, i);
      visit(point.applyMatrix4(mesh.matrixWorld));
    }
  }
}
function cameraRotation(camera) {
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(THREE.MathUtils.degToRad(-camera.pitch), THREE.MathUtils.degToRad(camera.yaw), 0, "YXZ")
  );
}
function measureSubject(object, rotation, times) {
  const inverse = rotation.clone().invert();
  const points = [];
  for (const time of times) {
    object.userData.animate?.(time);
    object.updateMatrixWorld(true);
    eachSubjectPoint(object, (p) => {
      p.applyQuaternion(inverse);
      points.push(p.x, p.y, p.z);
    });
  }
  return Float32Array.from(points);
}
function framingTimes(object, framing, restTime) {
  const loop = object.userData.loopDuration;
  if (!loop || framing.sample === "rest") return [restTime];
  return [restTime, ...Array.from({ length: 8 }, (_, i) => loop * i / 8)];
}
function fitCamera(camera, points, aspect, framing, rotation) {
  if (points.length < 3) return null;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < points.length; i += 3) {
    minX = Math.min(minX, points[i]);
    maxX = Math.max(maxX, points[i]);
    minY = Math.min(minY, points[i + 1]);
    maxY = Math.max(maxY, points[i + 1]);
    minZ = Math.min(minZ, points[i + 2]);
    maxZ = Math.max(maxZ, points[i + 2]);
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const spanX = Math.max(maxX - minX, 1e-3), spanY = Math.max(maxY - minY, 1e-3);
  let halfHeight;
  let distance;
  if (camera.isPerspectiveCamera) {
    const perspective = camera;
    perspective.aspect = aspect;
    const tanV = Math.tan(THREE.MathUtils.degToRad(perspective.fov / 2)), tanH = tanV * aspect;
    distance = 0;
    for (let i = 0; i < points.length; i += 3) {
      const need = points[i + 2] + Math.max(Math.abs(points[i] - cx) / (tanH * framing.maxWidth), Math.abs(points[i + 1] - cy) / (tanV * framing.fill));
      distance = Math.max(distance, need);
    }
    halfHeight = (distance - (minZ + maxZ) / 2) * tanV;
    perspective.near = Math.max(0.05, (distance - maxZ) * 0.5);
    perspective.far = distance - minZ + 20;
  } else {
    const ortho = camera;
    halfHeight = Math.max(spanY / (2 * framing.fill), spanX / (2 * framing.maxWidth * aspect));
    ortho.left = -halfHeight * aspect;
    ortho.right = halfHeight * aspect;
    ortho.top = halfHeight;
    ortho.bottom = -halfHeight;
    distance = maxZ + 10;
    ortho.near = 0.1;
    ortho.far = maxZ - minZ + 20;
  }
  const lens = new THREE.Vector3(cx, cy - framing.lift * 2 * halfHeight, distance).applyQuaternion(rotation);
  camera.position.copy(lens);
  camera.quaternion.copy(rotation);
  camera.updateProjectionMatrix();
  return { halfHeight, fillHeight: spanY / (2 * halfHeight), fillWidth: spanX / (2 * halfHeight * aspect) };
}
export {
  addContactShadow,
  cameraRotation,
  contactShadow,
  fitCamera,
  framingTimes,
  measureSubject,
  resolveLook
};
