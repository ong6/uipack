// src/deck/consulting/charts/Annotation.tsx
import { CX_TYPE, textWidth, wrapToWidth } from "../scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function annotationGeometry(point, at, text, maxWidth = 260, align = "start", size = CX_TYPE.callout) {
  const lines = wrapToWidth(text, size, maxWidth, 4);
  const w = Math.max(...lines.map((l) => textWidth(l, size)));
  const h = lines.length * size * 1.25;
  const bx = align === "end" ? at.x - w : at.x;
  const box = { x: bx, y: at.y, w, h };
  const gap = 10;
  let x1;
  let y1;
  if (point.x < box.x - gap) {
    x1 = box.x - gap;
    y1 = Math.min(Math.max(point.y, box.y + size * 0.6), box.y + h - size * 0.6);
  } else if (point.x > box.x + w + gap) {
    x1 = box.x + w + gap;
    y1 = Math.min(Math.max(point.y, box.y + size * 0.6), box.y + h - size * 0.6);
  } else {
    x1 = Math.min(Math.max(point.x, box.x), box.x + w);
    y1 = point.y < box.y ? box.y - gap : box.y + h + gap;
  }
  return { lines, box, leader: { x1, y1, x2: point.x, y2: point.y } };
}
function Annotation({ x, y, tx, ty, text, width = 260, align = "start" }) {
  const g = annotationGeometry({ x, y }, { x: tx, y: ty }, text, width, align);
  const size = CX_TYPE.callout;
  const textX = align === "end" ? g.box.x + g.box.w : g.box.x;
  return /* @__PURE__ */ jsxs("g", { className: "uipack-cx-callout", children: [
    /* @__PURE__ */ jsx("line", { className: "uipack-cx-callout__leader", x1: g.leader.x1, y1: g.leader.y1, x2: x, y2: y }),
    /* @__PURE__ */ jsx("circle", { className: "uipack-cx-callout__ring", cx: x, cy: y, r: 9 }),
    /* @__PURE__ */ jsx("circle", { className: "uipack-cx-callout__dot", cx: x, cy: y, r: 3.5 }),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: textX,
        y: g.box.y + size * 0.85,
        fontSize: size,
        textAnchor: align,
        className: "uipack-cx-t uipack-cx-callout__text uipack-cx-halo",
        children: g.lines.map((l, i) => /* @__PURE__ */ jsx("tspan", { x: textX, dy: i === 0 ? 0 : size * 1.25, children: l }, i))
      }
    )
  ] });
}
export {
  Annotation,
  annotationGeometry
};
