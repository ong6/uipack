"use client";
// src/Node.tsx
import { FocusRing, useItemSelection } from "./selection.js";
import { useFigureHover, hoverAttrs, isPointer, flowList } from "./hover.js";
import { icons } from "./icons/index.js";
import { useFontFloor, useTouchTarget } from "./scale.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var NODE_STRIP = 16;
function StripMark({ kind, x, y }) {
  const cy = y + NODE_STRIP / 2;
  if (kind === "window")
    return /* @__PURE__ */ jsx("g", { fill: "currentColor", fillOpacity: 0.4, children: [0, 1, 2].map((i) => /* @__PURE__ */ jsx("circle", { cx: x + i * 7, cy, r: 2 }, i)) });
  const line = {
    fill: "none",
    stroke: "currentColor",
    strokeOpacity: 0.5,
    strokeWidth: 1.25,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  };
  if (kind === "terminal") return /* @__PURE__ */ jsx("path", { ...line, d: `M ${x - 1} ${cy - 3} l 3 3 l -3 3 M ${x + 5} ${cy + 3} h 6` });
  return /* @__PURE__ */ jsx("path", { ...line, d: `M ${x - 1} ${cy - 4.5} h 5 l 3 3 v 6 h -8 Z M ${x + 4} ${cy - 4.5} v 3 h 3` });
}
var nodeName = (label, sub) => sub ? `${label}, ${sub}` : label;
function Node({
  x,
  y,
  w,
  h,
  label,
  sub,
  icon,
  align = icon ? "left" : "center",
  accent,
  dashed,
  flow,
  hint,
  href,
  size: size0 = 14,
  subSize: subSize0 = 11,
  id,
  inlay,
  strip
}) {
  const hover = useFigureHover();
  const size = useFontFloor(size0);
  const subSize = useFontFloor(subSize0);
  const hit = useTouchTarget(w, h);
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  const glyph = typeof icon === "string" ? icons[icon] : icon;
  const pad = 14;
  const tx = align === "center" ? x + w / 2 : x + pad + (glyph ? 26 : 0);
  const anchor = align === "center" ? "middle" : "start";
  const top = strip ? NODE_STRIP : 0;
  const mid = y + top + (h - top) / 2;
  const ty = sub ? mid - 3 : mid + size * 0.35;
  const flows = flowList(flow);
  const handlers = flows.length ? {
    onPointerEnter: (e) => isPointer(e) && hover.setFlow(flows[0]),
    onPointerLeave: (e) => isPointer(e) && hover.setFlow(null)
  } : {};
  const name = nodeName(label, sub);
  const selection = useItemSelection(label, hint, flows[0], !href && !!label, name);
  const body = /* @__PURE__ */ jsxs("g", { id, "data-uipack": "node", ...hoverAttrs(flow, void 0, hover), ...handlers, ...selection, children: [
    hint && !selection.role ? /* @__PURE__ */ jsx("title", { children: hint }) : null,
    /* @__PURE__ */ jsx(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx: 6,
        fill: "var(--uipack-surface)",
        stroke,
        strokeOpacity: accent ? 1 : 0.7,
        strokeWidth: 1.25,
        strokeDasharray: dashed ? "4 4" : void 0
      }
    ),
    strip ? /* @__PURE__ */ jsx("g", { "data-uipack": "node-strip", "data-strip": strip, "aria-hidden": "true", children: strip === "store" ? (
      // A store's strip is the lip of a cylinder: the divider bows, and needs no mark.
      /* @__PURE__ */ jsx(
        "path",
        {
          d: `M ${x} ${y + NODE_STRIP - 4} Q ${x + w / 2} ${y + NODE_STRIP + 4} ${x + w} ${y + NODE_STRIP - 4}`,
          fill: "none",
          stroke,
          strokeOpacity: 0.3,
          strokeWidth: 1
        }
      )
    ) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "line",
        {
          x1: x,
          y1: y + NODE_STRIP,
          x2: x + w,
          y2: y + NODE_STRIP,
          stroke,
          strokeOpacity: 0.3,
          strokeWidth: 1
        }
      ),
      /* @__PURE__ */ jsx(StripMark, { kind: strip, x: x + 10, y })
    ] }) }) : null,
    selection.role ? /* @__PURE__ */ jsx(FocusRing, { x, y, w, h, rx: 6 }) : null,
    inlay,
    /* @__PURE__ */ jsx(
      "path",
      {
        className: "uipack__touch-target",
        d: `M ${x - (hit.w - w) / 2} ${y - (hit.h - h) / 2} h ${hit.w} v ${hit.h} h ${-hit.w} Z`,
        fill: "transparent",
        stroke: "none",
        "aria-hidden": "true"
      }
    ),
    glyph ? /* @__PURE__ */ jsx(
      "g",
      {
        transform: `translate(${x + pad}, ${mid - 8})`,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        children: glyph
      }
    ) : null,
    /* @__PURE__ */ jsx(
      "text",
      {
        x: tx,
        y: ty,
        textAnchor: anchor,
        fontSize: size,
        fontWeight: 600,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        children: label
      }
    ),
    sub ? " " : null,
    sub ? /* @__PURE__ */ jsx(
      "text",
      {
        x: tx,
        y: mid + subSize + 2,
        textAnchor: anchor,
        fontSize: subSize,
        fontFamily: "var(--uipack-mono)",
        fill: "currentColor",
        fillOpacity: 0.75,
        children: sub
      }
    ) : null
  ] });
  return href ? /* @__PURE__ */ jsx("a", { href, className: "uipack__link", "aria-label": name, children: body }) : body;
}
export {
  NODE_STRIP,
  Node,
  nodeName
};
