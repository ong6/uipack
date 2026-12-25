// src/objects/scenes.ts
import { contact, tennis, trading, server, travel } from "./studio.js";
import { ai } from "./studio-ai.js";
import { reading } from "./studio-reading.js";
var builders = {
  contact,
  tennis,
  trading,
  server,
  travel,
  ai,
  reading
};
function createObject(subject, three) {
  var _a;
  const build = typeof subject === "function" ? three && (() => subject({ THREE: three })) : subject ? builders[subject] : null;
  if (!build) return null;
  const object = build();
  (_a = object.userData).style ?? (_a.style = "ink");
  object.userData.animate?.(0);
  return object;
}
function texturesOf(material) {
  const found = [];
  const consider = (value) => {
    if (value?.isTexture) found.push(value);
  };
  for (const value of Object.values(material)) consider(value);
  const uniforms = material.uniforms;
  if (uniforms) for (const uniform of Object.values(uniforms)) consider(uniform?.value);
  return found;
}
function disposeObject(root) {
  root.traverse((item) => item.userData.dispose?.());
  const geometries = /* @__PURE__ */ new Set(), materials = /* @__PURE__ */ new Set(), textures = /* @__PURE__ */ new Set();
  root.traverse((item) => {
    const drawable = item;
    if (drawable.geometry) geometries.add(drawable.geometry);
    if (drawable.material)
      for (const material of Array.isArray(drawable.material) ? drawable.material : [drawable.material]) {
        materials.add(material);
        for (const texture of texturesOf(material)) textures.add(texture);
      }
  });
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
}
export {
  createObject,
  disposeObject
};
