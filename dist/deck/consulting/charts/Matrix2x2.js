"use client";
// src/deck/consulting/charts/Matrix2x2.tsx
import { useChartSize } from "../hooks.js";
import { CX_TYPE, bubbleRadius, linearScale, textWidth, wrapToWidth } from "../scale.js";
import { defaultFormat, fill, Frame, growStyle, Text } from "./shared.js";
import { Annotation } from "./Annotation.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Matrix2x2({
  x: xa,
  y: ya,
  points,
  quadrants,
  focus,
  maxRadius = 46,
  callout,
  alt,
  width,
  height
}) {
  const size = useChartSize({ width, height });
  const W = size.width;
  const H = size.height;
  const fx = xa.format ?? defaultFormat;
  const fy = ya.format ?? defaultFormat;
  const xSplit = xa.split ?? (xa.domain[0] + xa.domain[1]) / 2;
  const ySplit = ya.split ?? (ya.domain[0] + ya.domain[1]) / 2;
  const yTicks = [ya.domain[0], ySplit, ya.domain[1]];
  const xTicks = [xa.domain[0], xSplit, xa.domain[1]];
  const tickW = Math.max(...yTicks.map((t) => textWidth(fy(t), CX_TYPE.tick))) + 12;
  const left = 34 + tickW;
  const right = W - 8;
  const top = 8;
  const bottom = H - 72;
  const xs = linearScale(xa.domain, [left, right]);
  const ys = linearScale(ya.domain, [bottom, top]);
  const maxSize = Math.max(...points.map((p) => p.size ?? 1));
  const midX = xs(xSplit);
  const midY = ys(ySplit);
  const quads = {
    tl: { x: left, y: top, w: midX - left, h: midY - top },
    tr: { x: midX, y: top, w: right - midX, h: midY - top },
    bl: { x: left, y: midY, w: midX - left, h: bottom - midY },
    br: { x: midX, y: midY, w: right - midX, h: bottom - midY }
  };
  const label = alt ?? `2 by 2 matrix: ${xa.label} against ${ya.label}. ${points.map((p) => `${p.label}: ${fx(p.x)}, ${fy(p.y)}${p.size !== void 0 ? `, size ${p.size}` : ""}`).join("; ")}.`;
  const sorted = [...points].sort((a, b) => (b.size ?? 1) - (a.size ?? 1));
  return /* @__PURE__ */ jsxs(Frame, { size, label, children: [
    focus && /* @__PURE__ */ jsx(
      "rect",
      {
        className: "uipack-cx-quad-focus",
        ...{ x: quads[focus].x, y: quads[focus].y, width: quads[focus].w, height: quads[focus].h }
      }
    ),
    /* @__PURE__ */ jsx("rect", { className: "uipack-cx-plot-edge", x: left, y: top, width: right - left, height: bottom - top }),
    /* @__PURE__ */ jsx("line", { className: "uipack-cx-split", x1: midX, x2: midX, y1: top, y2: bottom }),
    /* @__PURE__ */ jsx("line", { className: "uipack-cx-split", x1: left, x2: right, y1: midY, y2: midY }),
    quadrants && ["tl", "tr", "bl", "br"].map((q, i) => {
      const r = quads[q];
      const atRight = q === "tr" || q === "br";
      const atBottom = q === "bl" || q === "br";
      const lines = wrapToWidth(quadrants[i].toUpperCase(), CX_TYPE.quadrant, r.w * 0.55, 2);
      const lh = CX_TYPE.quadrant * 1.25;
      return /* @__PURE__ */ jsx(
        "text",
        {
          x: atRight ? r.x + r.w - 16 : r.x + 16,
          y: atBottom ? r.y + r.h - 16 - (lines.length - 1) * lh : r.y + 16 + CX_TYPE.quadrant * 0.8,
          fontSize: CX_TYPE.quadrant,
          textAnchor: atRight ? "end" : "start",
          className: "uipack-cx-quad-label",
          "data-focus": focus === q ? "" : void 0,
          children: lines.map((l, k) => /* @__PURE__ */ jsx("tspan", { x: atRight ? r.x + r.w - 16 : r.x + 16, dy: k === 0 ? 0 : lh, children: l }, k))
        },
        q
      );
    }),
    yTicks.map((t) => /* @__PURE__ */ jsx(Text, { x: left - 10, y: ys(t), size: CX_TYPE.tick, anchor: "end", muted: true, className: "uipack-cx-tabular", children: fy(t) }, `y${t}`)),
    xTicks.map((t, i) => /* @__PURE__ */ jsx(
      Text,
      {
        x: xs(t),
        y: bottom + 20,
        size: CX_TYPE.tick,
        anchor: i === 0 ? "start" : i === 2 ? "end" : "middle",
        muted: true,
        className: "uipack-cx-tabular",
        children: fx(t)
      },
      `x${t}`
    )),
    /* @__PURE__ */ jsx(Text, { x: (left + right) / 2, y: H - 8, size: CX_TYPE.tick, anchor: "middle", weight: 600, baseline: "auto", children: `${xa.label} \u2192` }),
    /* @__PURE__ */ jsx(
      "text",
      {
        transform: `translate(14 ${(top + bottom) / 2}) rotate(-90)`,
        fontSize: CX_TYPE.tick,
        textAnchor: "middle",
        dominantBaseline: "central",
        className: "uipack-cx-t uipack-cx-t--strong",
        children: `${ya.label} \u2192`
      }
    ),
    sorted.map((p, i) => {
      const cx = xs(p.x);
      const cy = ys(p.y);
      const r = bubbleRadius(p.size ?? 1, maxSize, maxRadius);
      const at = p.labelAt ?? "right";
      const lx = at === "right" ? cx + r + 10 : at === "left" ? cx - r - 10 : cx;
      const ly = at === "top" ? cy - r - 18 : at === "bottom" ? cy + r + 20 : cy;
      return /* @__PURE__ */ jsxs("g", { "data-highlight": p.highlight ? "" : void 0, children: [
        /* @__PURE__ */ jsx(
          "circle",
          {
            className: "uipack-cx-bubble uipack-cx-grow",
            "data-axis": "both",
            cx,
            cy,
            r,
            style: { ...growStyle("50% 50%", i * 50), fill: p.highlight ? fill.accent : fill.context },
            children: /* @__PURE__ */ jsx("title", { children: `${p.label}: ${xa.label} ${fx(p.x)}, ${ya.label} ${fy(p.y)}` })
          }
        ),
        /* @__PURE__ */ jsx(
          Text,
          {
            x: lx,
            y: ly,
            anchor: at === "right" ? "start" : at === "left" ? "end" : "middle",
            weight: p.highlight ? 600 : void 0,
            halo: true,
            children: p.label
          }
        )
      ] }, p.label);
    }),
    callout && (() => {
      const p = points.find((q) => q.label === callout.label);
      if (!p) return null;
      const px = xs(p.x);
      const py = ys(p.y);
      return /* @__PURE__ */ jsx(
        Annotation,
        {
          x: px,
          y: py,
          tx: px + callout.dx,
          ty: py + callout.dy,
          text: callout.text,
          width: callout.width,
          align: callout.align
        }
      );
    })()
  ] });
}
export {
  Matrix2x2
};
