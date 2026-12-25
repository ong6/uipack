"use client";
// src/UserFlow.tsx
import { useFigureHover, hoverAttrs, isPointer, flowList } from "./hover.js";
import { icons } from "./icons/index.js";
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
var EDGE = { stroke: "currentColor", strokeOpacity: 0.7, strokeWidth: 1.25 };
function useFlowHover(flow) {
  const hover = useFigureHover();
  const flows = flowList(flow);
  const handlers = flows.length ? {
    onPointerEnter: (e) => isPointer(e) && hover.setFlow(flows[0]),
    onPointerLeave: (e) => isPointer(e) && hover.setFlow(null)
  } : {};
  return { ...hoverAttrs(flow, void 0, hover), ...handlers };
}
function Actor({ cx, cy, r = 28, role, sub, labelSide = "below", flow }) {
  const size = useFontFloor(11);
  const subSize = useFontFloor(11);
  const s = r * 1.25 / 16;
  const below = labelSide === "below";
  const tx = below ? cx : cx + r + 14;
  const ty = below ? cy + r + 22 : cy - 2;
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "actor", ...useFlowHover(flow), children: [
    /* @__PURE__ */ jsx("circle", { cx, cy, r, fill: "var(--uipack-surface-raised, var(--uipack-surface))", ...EDGE }),
    /* @__PURE__ */ jsx(
      "g",
      {
        transform: `translate(${cx - 8 * s}, ${cy - 8 * s}) scale(${s})`,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5 / s,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        children: icons.user
      }
    ),
    /* @__PURE__ */ jsx("text", { x: tx, y: ty, textAnchor: below ? "middle" : "start", fontSize: size, fill: "currentColor", ...labelVoice, children: role }),
    sub ? /* @__PURE__ */ jsx(
      "text",
      {
        x: tx,
        y: ty + subSize + 6,
        textAnchor: below ? "middle" : "start",
        fontFamily: "var(--uipack-mono)",
        fontSize: subSize,
        fill: "currentColor",
        fillOpacity: 0.7,
        children: sub
      }
    ) : null
  ] });
}
function Screen({ x, y, w, h = 128, title, lines = [], accent, flow }) {
  const titleSize = useFontFloor(13);
  const lineSize = useFontFloor(11);
  const bar = 22;
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "screen", ...useFlowHover(flow), children: [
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
        strokeWidth: 1.25
      }
    ),
    /* @__PURE__ */ jsx("line", { x1: x, y1: y + bar, x2: x + w, y2: y + bar, stroke, strokeOpacity: 0.35, strokeWidth: 1 }),
    [0, 1, 2].map((i) => /* @__PURE__ */ jsx("circle", { cx: x + 12 + i * 9, cy: y + bar / 2, r: 2.5, fill: "currentColor", fillOpacity: 0.35 }, i)),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 14,
        y: y + bar + 24,
        fontSize: titleSize,
        fontWeight: 600,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        children: title
      }
    ),
    lines.map((t, i) => /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 14,
        y: y + bar + 46 + i * (lineSize + 7),
        fontFamily: "var(--uipack-mono)",
        fontSize: lineSize,
        fill: "currentColor",
        fillOpacity: 0.75,
        children: t
      },
      `${i}-${t}`
    )),
    /* @__PURE__ */ jsx("rect", { x: x + 14, y: y + h - 16, width: (w - 28) * 0.55, height: 5, rx: 2.5, fill: "currentColor", fillOpacity: 0.12 })
  ] });
}
function Action({ x, y, w, h = 44, label, sub, flow }) {
  const size = useFontFloor(13);
  const subSize = useFontFloor(11);
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "action", ...useFlowHover(flow), children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, rx: h / 2, fill: "var(--uipack-surface-raised, var(--uipack-surface))", ...EDGE }),
    /* @__PURE__ */ jsx("text", { x: x + w / 2, y: y + h / 2 + size * 0.35, textAnchor: "middle", fontSize: size, fontWeight: 600, fill: "currentColor", children: label }),
    sub ? /* @__PURE__ */ jsx(
      "text",
      {
        x: x + w / 2,
        y: y + h + subSize + 6,
        textAnchor: "middle",
        fontFamily: "var(--uipack-mono)",
        fontSize: subSize,
        fill: "currentColor",
        fillOpacity: 0.7,
        children: sub
      }
    ) : null
  ] });
}
function Decision({ cx, cy, r = 40, label, flow }) {
  const size = useFontFloor(11);
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "decision", ...useFlowHover(flow), children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`,
        fill: "var(--uipack-surface)",
        ...EDGE,
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: cx,
        y: cy + size * 0.35,
        textAnchor: "middle",
        fontFamily: "var(--uipack-mono)",
        fontSize: size,
        fontWeight: 700,
        fill: "currentColor",
        children: label
      }
    )
  ] });
}
function Outcome({ x, y, w, h = 56, label, sub, flow }) {
  const size = useFontFloor(13);
  const subSize = useFontFloor(11);
  const cx = x + 22;
  const cy = y + h / 2;
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "outcome", ...useFlowHover(flow), children: [
    /* @__PURE__ */ jsx(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx: h / 2,
        fill: "var(--uipack-surface)",
        stroke: "var(--uipack-accent)",
        strokeWidth: 1.5
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx, cy, r: 10, fill: "none", stroke: "var(--uipack-accent)", strokeWidth: 1.5 }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M ${cx - 4.5} ${cy} l 3 3 l 6 -6`,
        fill: "none",
        stroke: "var(--uipack-accent)",
        strokeWidth: 1.75,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx("text", { x: x + 42, y: sub ? cy - 3 : cy + size * 0.35, fontSize: size, fontWeight: 600, fill: "var(--uipack-accent-ink)", children: label }),
    sub ? /* @__PURE__ */ jsx(
      "text",
      {
        x: x + 42,
        y: cy + subSize + 2,
        fontFamily: "var(--uipack-mono)",
        fontSize: subSize,
        fill: "currentColor",
        fillOpacity: 0.75,
        children: sub
      }
    ) : null
  ] });
}
function LaneRule({ x1, x2, y }) {
  return /* @__PURE__ */ jsx(
    "line",
    {
      "data-uipack": "lane-rule",
      x1,
      y1: y,
      x2,
      y2: y,
      stroke: "currentColor",
      strokeOpacity: 0.18,
      strokeWidth: 1,
      strokeDasharray: "2 6"
    }
  );
}
export {
  Action,
  Actor,
  Decision,
  LaneRule,
  Outcome,
  Screen
};
