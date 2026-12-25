"use client";
// src/CurvePlot.tsx
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var r1 = (n) => Math.round(n * 10) / 10;
function curveSegments(pts) {
  const n = pts.length;
  const d = pts.slice(0, -1).map((p, i) => (pts[i + 1][1] - p[1]) / (pts[i + 1][0] - p[0] || 1));
  const m = pts.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return pts.slice(0, -1).map((p, i) => {
    const q = pts[i + 1];
    const h = (q[0] - p[0]) / 3;
    return [p, [p[0] + h, p[1] + m[i] * h], [q[0] - h, q[1] - m[i + 1] * h], q];
  });
}
var cubic = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
function curveAt(pts, x) {
  const segs = curveSegments(pts);
  const seg = segs.find((s) => x <= s[3][0]) ?? segs[segs.length - 1];
  const t = Math.min(1, Math.max(0, (x - seg[0][0]) / (seg[3][0] - seg[0][0] || 1)));
  return cubic(seg[0][1], seg[1][1], seg[2][1], seg[3][1], t);
}
function Pin({
  x,
  y,
  rise,
  label,
  accent,
  back,
  right,
  size
}) {
  const ink = accent ? "var(--uipack-accent)" : "currentColor";
  const tw = label.length * size * 0.62 + label.length * size * 0.08;
  const left = back || x + 10 + tw > right;
  const ty = y - rise;
  const tx = left ? x - 10 : x + 10;
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M${x},${y} V${ty} H${left ? x - 6 : x + 6}`,
        fill: "none",
        stroke: ink,
        strokeOpacity: accent ? 1 : 0.6,
        strokeWidth: 1
      }
    ),
    /* @__PURE__ */ jsx("rect", { x: left ? tx - tw - 4 : tx - 4, y: ty - size * 0.7, width: tw + 8, height: size * 1.4, fill: "var(--uipack-bg)" }),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: tx,
        y: ty + size * 0.36,
        textAnchor: left ? "end" : "start",
        fontSize: size,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        ...labelVoice,
        children: label
      }
    )
  ] });
}
function CurvePlot({ x, y, w, h, points, xTitle, yTitle, xEnds, notes = [], measure, size: size0 = 14 }) {
  const small = useFontFloor(size0 - 2);
  const bottom = y + h;
  const px = (u) => r1(x + u * w);
  const py = (v) => r1(bottom - v * h);
  const segs = curveSegments(points);
  const d = `M${px(points[0][0])},${py(points[0][1])} ` + segs.map(([, c1, c2, p]) => `C${px(c1[0])},${py(c1[1])} ${px(c2[0])},${py(c2[1])} ${px(p[0])},${py(p[1])}`).join(" ");
  const head = 6;
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "curve-plot", children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M${x},${y - 12} V${bottom} H${x + w + 12} M${x - head / 1.4},${y - 12 + head} L${x},${y - 12} L${x + head / 1.4},${y - 12 + head} M${x + w + 12 - head},${bottom - head / 1.4} L${x + w + 12},${bottom} L${x + w + 12 - head},${bottom + head / 1.4}`,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.25,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    yTitle ? /* @__PURE__ */ jsx(
      "text",
      {
        transform: `translate(${x - 18}, ${y + h / 2}) rotate(-90)`,
        textAnchor: "middle",
        fontSize: small,
        fill: "currentColor",
        ...labelVoice,
        children: yTitle
      }
    ) : null,
    xTitle ? /* @__PURE__ */ jsx("text", { x: x + w / 2, y: bottom + 26, textAnchor: "middle", fontSize: small, fill: "currentColor", ...labelVoice, children: xTitle }) : null,
    xEnds ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("text", { x, y: bottom + 26, fontSize: small, fill: "currentColor", fillOpacity: 0.8, children: xEnds[0] }),
      /* @__PURE__ */ jsx("text", { x: x + w + 12, y: bottom + 26, textAnchor: "end", fontSize: small, fill: "currentColor", fillOpacity: 0.8, children: xEnds[1] })
    ] }) : null,
    /* @__PURE__ */ jsx("path", { d, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" }),
    measure ? (() => {
      const mx = px(measure.at);
      const top = py(curveAt(points, measure.at)) + 3;
      const end = bottom - 1;
      const cap = 5;
      return /* @__PURE__ */ jsxs("g", { "data-uipack": "curve-measure", children: [
        /* @__PURE__ */ jsx(
          "path",
          {
            d: `M${mx},${top} V${end} M${mx - cap},${top} H${mx + cap} M${mx - cap},${end} H${mx + cap}`,
            fill: "none",
            stroke: "var(--uipack-accent)",
            strokeWidth: 1.5
          }
        ),
        /* @__PURE__ */ jsx(Pin, { x: mx, y: top - 6, rise: 22, label: measure.label, accent: true, right: x + w + 12, size: small })
      ] });
    })() : null,
    notes.map((n) => {
      const cx = px(n.at);
      const cy = py(curveAt(points, n.at));
      return /* @__PURE__ */ jsxs("g", { "data-uipack": "curve-note", children: [
        /* @__PURE__ */ jsx(
          Pin,
          {
            x: cx,
            y: cy - (n.accent ? 9 : 4),
            rise: Math.abs(n.dy ?? 24),
            label: n.label,
            accent: n.accent,
            back: (n.dx ?? 1) < 0,
            right: x + w + 12,
            size: small
          }
        ),
        n.accent ? /* @__PURE__ */ jsx("circle", { cx, cy, r: 5, fill: "var(--uipack-bg)", stroke: "var(--uipack-accent)", strokeWidth: 3 }) : null
      ] }, n.label);
    })
  ] });
}
export {
  CurvePlot,
  curveAt,
  curveSegments
};
