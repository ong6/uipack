"use client";
// src/objects/gallery.tsx
import { ObjectScene } from "./ObjectScene.js";
import { objectScenes } from "./scene-list.js";
import { keepFocusedInView } from "../env.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function AnimationWorkspace({
  library,
  children,
  theme
}) {
  return /* @__PURE__ */ jsxs("div", { className: "uipack-animation-workspace", "data-theme": theme, children: [
    /* @__PURE__ */ jsx("div", { className: "uipack-animation-library", children: library }),
    /* @__PURE__ */ jsx("div", { className: "uipack-animation-detail", children })
  ] });
}
function ObjectGallery({
  kind,
  theme,
  onChange
}) {
  const scene = objectScenes.find((item) => item.id === kind);
  return /* @__PURE__ */ jsxs(
    AnimationWorkspace,
    {
      theme,
      library: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("h3", { children: "Object library" }),
        /* @__PURE__ */ jsx("nav", { "aria-label": "Choose an object", className: "uipack-scene-list", onFocus: keepFocusedInView, children: objectScenes.map((item) => /* @__PURE__ */ jsxs("button", { type: "button", "aria-pressed": kind === item.id, onClick: () => onChange(item.id), children: [
          item.title,
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2197" })
        ] }, item.id)) })
      ] }),
      children: [
        /* @__PURE__ */ jsxs("header", { className: "uipack-animation-heading", children: [
          /* @__PURE__ */ jsx("h3", { children: scene.title }),
          /* @__PURE__ */ jsx("span", { children: "Live 3D preview" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "uipack-gallery-stage", children: /* @__PURE__ */ jsx(ObjectScene, { kind, label: scene.title, theme }, kind) }),
        /* @__PURE__ */ jsx("p", { className: "uipack-gallery-description", children: scene.description })
      ]
    }
  );
}
export {
  AnimationWorkspace,
  ObjectGallery
};
