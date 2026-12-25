"use client";
// src/selection.tsx
import { createContext, useContext, useId } from "react";
import { jsx } from "react/jsx-runtime";
var SelectionContext = /* @__PURE__ */ createContext({ enabled: false, selected: null, select: () => {
} });
function useItemSelection(label, detail, flow, enabled = true, name = label) {
  const id = useId();
  const context = useContext(SelectionContext);
  if (!context.enabled || !enabled || !(detail || flow)) return {};
  const selected = context.selected?.id === id;
  const toggle = (anchor) => context.select(selected ? null : { id, label, detail, flow, anchor });
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": name ?? void 0,
    "aria-pressed": selected,
    "data-selected": selected ? "true" : void 0,
    onClick: (event) => {
      event.stopPropagation();
      toggle(event.currentTarget);
    },
    onKeyDown: (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        toggle(event.currentTarget);
      }
    }
  };
}
function FocusRing({ x, y, w, h, rx }) {
  const gap = 4;
  return /* @__PURE__ */ jsx("g", { className: "uipack__focus-ring", "aria-hidden": "true", pointerEvents: "none", children: /* @__PURE__ */ jsx("rect", { x: x - gap, y: y - gap, width: w + gap * 2, height: h + gap * 2, rx: rx + gap }) });
}
export {
  FocusRing,
  SelectionContext,
  useItemSelection
};
