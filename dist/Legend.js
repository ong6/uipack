"use client";
// src/Legend.tsx
import { useFigureHover, isPointer } from "./hover.js";
import { Token } from "./tokens.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Legend({ items }) {
  const hover = useFigureHover();
  if (!items.length) return null;
  return /* @__PURE__ */ jsx("ul", { className: "uipack__legend", "aria-label": "Legend", children: items.map((it) => {
    const kind = it.kind ?? "neutral";
    const hoverable = kind !== "neutral";
    return /* @__PURE__ */ jsxs(
      "li",
      {
        "data-kind": kind,
        "data-state": hover.kind ? hover.kind === kind ? "hit" : "dim" : void 0,
        onPointerEnter: hoverable ? (e) => isPointer(e) && hover.setKind(kind) : void 0,
        onPointerLeave: hoverable ? (e) => isPointer(e) && hover.setKind(null) : void 0,
        children: [
          /* @__PURE__ */ jsx("svg", { viewBox: "-8 -8 16 16", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Token, { kind, shape: it.shape, r: 5.5 }) }),
          /* @__PURE__ */ jsx("span", { children: it.label })
        ]
      },
      it.label
    );
  }) });
}
export {
  Legend
};
