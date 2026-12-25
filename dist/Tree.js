"use client";
// src/Tree.tsx
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { useFigureHover, hoverAttrs, isPointer, flowList } from "./hover.js";
import { FocusRing, useItemSelection } from "./selection.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function TreeRail({ x, y, rows, to }) {
  if (!rows.length) return null;
  const end = Math.max(...rows);
  const d = [`M${x},${y} V${end}`, ...rows.map((r, i) => `M${x},${r} H${Array.isArray(to) ? to[i] : to}`)].join(" ");
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "tree-rail", children: [
    /* @__PURE__ */ jsx("path", { d, fill: "none", stroke: "currentColor", strokeOpacity: 0.8, strokeWidth: 1.25 }),
    rows.map((r) => /* @__PURE__ */ jsx("circle", { "data-uipack": "junction", cx: x, cy: r, r: 2.5, fill: "currentColor", fillOpacity: 0.7 }, r))
  ] });
}
var wash = { fill: "var(--uipack-accent)", fillOpacity: 0.16 };
var paper = { fill: "var(--uipack-surface)" };
function FolderMark({ x, y, size = 22, tint = true }) {
  const w = size;
  const h = Math.round(size * 0.72);
  const t = y - h / 2;
  const tab = w * 0.38;
  const d = `M${x + 2},${t} H${x + tab} L${x + tab + 3},${t + 3} H${x + w - 2} Q${x + w},${t + 3} ${x + w},${t + 5} V${t + h - 2} Q${x + w},${t + h} ${x + w - 2},${t + h} H${x + 2} Q${x},${t + h} ${x},${t + h - 2} V${t + 2} Q${x},${t} ${x + 2},${t} Z`;
  return /* @__PURE__ */ jsx(
    "path",
    {
      "data-uipack": "folder-mark",
      d,
      ...tint ? wash : paper,
      stroke: "currentColor",
      strokeWidth: 1.25,
      strokeLinejoin: "round"
    }
  );
}
function FileMark({ x, y, size = 16, tint = false }) {
  const w = size;
  const h = Math.round(size * 1.25);
  const t = y - h / 2;
  const f = w * 0.34;
  const d = `M${x},${t} H${x + w - f} L${x + w},${t + f} V${t + h} H${x} Z M${x + w - f},${t} V${t + f} H${x + w}`;
  return /* @__PURE__ */ jsx(
    "path",
    {
      "data-uipack": "file-mark",
      d,
      ...tint ? wash : paper,
      stroke: "currentColor",
      strokeWidth: 1.25,
      strokeLinejoin: "round"
    }
  );
}
function Sheet({
  x,
  y,
  w,
  h,
  name,
  title,
  note,
  titleX = 20,
  head: head0,
  accent,
  children,
  size: size0 = 16,
  flow,
  hint
}) {
  const hover = useFigureHover();
  const flows = flowList(flow);
  const label = title ?? name ?? "File";
  const selection = useItemSelection(label, hint, flows[0], true, name || title ? null : label);
  const handlers = flows.length ? {
    onPointerEnter: (e) => isPointer(e) && hover.setFlow(flows[0]),
    onPointerLeave: (e) => isPointer(e) && hover.setFlow(null)
  } : {};
  const size = useFontFloor(size0);
  const eyebrow = useFontFloor(12);
  const noteSize = useFontFloor(size0 - 2);
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  const head = head0 ?? (name ? 76 : 52);
  const pad = 20;
  const top = name ? 30 : 0;
  const rowY = (children ? y + top + (head - top) / 2 : y + top + (h - top) / 2) - (name ? 2 : 0);
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "sheet", ...hoverAttrs(flow, void 0, hover), ...handlers, ...selection, children: [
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
        strokeOpacity: accent ? 1 : 0.8,
        strokeWidth: 1.25
      }
    ),
    selection.role ? /* @__PURE__ */ jsx(FocusRing, { x, y, w, h, rx: 6 }) : null,
    name ? /* @__PURE__ */ jsx(
      "text",
      {
        x: x + pad,
        y: y + 24,
        fontSize: eyebrow,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        fillOpacity: accent ? 1 : 0.75,
        ...labelVoice,
        children: name
      }
    ) : null,
    title || note ? /* @__PURE__ */ jsxs("text", { x: x + titleX, y: rowY + size * 0.36, fontSize: size, fontWeight: 600, fill: "currentColor", children: [
      title,
      note ? /* @__PURE__ */ jsx("tspan", { dx: title ? 12 : 0, fontSize: noteSize, fontWeight: 400, fillOpacity: 0.72, children: note }) : null
    ] }) : null,
    children ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "line",
        {
          x1: x + pad,
          x2: x + w - pad,
          y1: y + head,
          y2: y + head,
          stroke: "currentColor",
          strokeOpacity: 0.35,
          strokeWidth: 1.25,
          strokeDasharray: "2 4"
        }
      ),
      children
    ] }) : null
  ] });
}
export {
  FileMark,
  FolderMark,
  Sheet,
  TreeRail
};
