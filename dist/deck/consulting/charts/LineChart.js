"use client";
// src/deck/consulting/charts/LineChart.tsx
import { useChartSize } from "../hooks.js";
import { CX_TYPE, linearScale, niceTicks, spreadLabels, textWidth } from "../scale.js";
import { defaultFormat, fill, Frame, Text } from "./shared.js";
import { Annotation } from "./Annotation.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function LineChart({
  x: periods,
  series,
  format = defaultFormat,
  tickFormat,
  domain,
  reference,
  annotate,
  alt,
  width,
  height
}) {
  const size = useChartSize({ width, height });
  const W = size.width;
  const H = size.height;
  const all = series.flatMap((s) => s.values.filter((v) => v !== null));
  const hasValues = all.length > 0 || reference !== void 0;
  const nice = niceTicks(
    hasValues ? Math.min(...all, reference?.value ?? Infinity) : 0,
    hasValues ? Math.max(...all, reference?.value ?? -Infinity) : 1,
    4
  );
  const dom = domain ?? nice.domain;
  const ticks = domain ? niceTicks(domain[0], domain[1], 4).ticks.filter((t) => t >= domain[0] && t <= domain[1]) : nice.ticks;
  const tf = tickFormat ?? format;
  const emphasis = series.some((s) => s.highlight);
  const stroke = (s, i) => emphasis ? s.highlight ? fill.accent : fill.context : fill.series(i);
  const lastOf = (s) => {
    for (let i = s.values.length - 1; i >= 0; i--) if (s.values[i] !== null) return i;
    return -1;
  };
  const endText = series.map((s) => {
    const li = lastOf(s);
    return { name: s.name, value: li >= 0 ? format(s.values[li]) : "" };
  });
  const endW = Math.max(0, ...endText.map((e) => textWidth(`${e.name} ${e.value}`, CX_TYPE.label, 600))) + 30;
  const tickW = Math.max(0, ...ticks.map((t) => textWidth(tf(t), CX_TYPE.tick))) + 14;
  const left = tickW;
  const right = W - endW;
  const top = 18;
  const bottom = H - CX_TYPE.tick - 22;
  const xs = (i) => periods.length <= 1 ? left : left + i / (periods.length - 1) * (right - left - 16) + 8;
  const ys = linearScale(dom, [bottom, top]);
  const label = alt ?? `Line chart, ${periods[0]} to ${periods[periods.length - 1]}. ${series.map((s) => `${s.name}: ${s.values.map((v) => v === null ? "n/a" : format(v)).join(", ")}`).join("; ")}.`;
  const ends = series.map((s) => {
    const li = lastOf(s);
    return li >= 0 ? { x: xs(li), y: ys(s.values[li]) } : null;
  });
  const placed = spreadLabels(
    ends.map((e) => e?.y ?? 0),
    CX_TYPE.label * 1.3,
    top,
    bottom
  );
  const everyN = periods.length ? Math.max(1, Math.ceil(Math.max(0, ...periods.map((p) => textWidth(p, CX_TYPE.tick))) / Math.max(1, (right - left) / periods.length - 12))) : 1;
  return /* @__PURE__ */ jsxs(Frame, { size, label, children: [
    ticks.map((t) => /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("line", { className: "uipack-cx-grid", x1: left, x2: right, y1: ys(t), y2: ys(t) }),
      /* @__PURE__ */ jsx(Text, { x: left - 12, y: ys(t), size: CX_TYPE.tick, anchor: "end", muted: true, className: "uipack-cx-tabular", children: tf(t) })
    ] }, t)),
    reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx("line", { x1: left, x2: right, y1: ys(reference.value), y2: ys(reference.value) }) }),
    periods.map(
      (p, i) => i % everyN === 0 || i === periods.length - 1 ? /* @__PURE__ */ jsx(Text, { x: xs(i), y: H - 10, size: CX_TYPE.tick, anchor: "middle", muted: true, baseline: "auto", children: p }, p) : null
    ),
    series.map((s, si) => {
      const pts = s.values.map((v, i) => v === null ? null : [xs(i), ys(v)]);
      let d = "";
      let pen = false;
      for (const p of pts) {
        if (!p) {
          pen = false;
          continue;
        }
        d += `${pen ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
        pen = true;
      }
      const e = ends[si];
      const ly = placed[si];
      const nudged = e && Math.abs(ly - e.y) > 4;
      return /* @__PURE__ */ jsxs("g", { "data-highlight": s.highlight ? "" : void 0, children: [
        /* @__PURE__ */ jsx("path", { className: "uipack-cx-line uipack-cx-draw", pathLength: 1, d, style: { stroke: stroke(s, si) }, children: /* @__PURE__ */ jsx("title", { children: `${s.name}: ${s.values.map((v, i) => `${periods[i]} ${v === null ? "n/a" : format(v)}`).join(", ")}` }) }),
        e && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("circle", { className: "uipack-cx-dot", cx: e.x, cy: e.y, r: 6, style: { fill: stroke(s, si) } }),
          nudged && /* @__PURE__ */ jsx("line", { className: "uipack-cx-leader", x1: e.x + 9, y1: e.y, x2: e.x + 20, y2: ly }),
          /* @__PURE__ */ jsxs(
            "text",
            {
              x: e.x + 22,
              y: ly,
              fontSize: CX_TYPE.label,
              dominantBaseline: "central",
              className: ["uipack-cx-t", s.highlight || !emphasis ? "uipack-cx-t--strong" : "uipack-cx-t--muted"].join(" "),
              children: [
                s.name,
                " ",
                /* @__PURE__ */ jsx("tspan", { className: "uipack-cx-t--strong", children: endText[si].value })
              ]
            }
          )
        ] })
      ] }, s.name);
    }),
    reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx(Text, { x: left + 8, y: Math.max(14, ys(reference.value) - 16), size: CX_TYPE.tick, muted: true, halo: true, children: reference.label }) }),
    annotate && (() => {
      const si = typeof annotate.series === "number" ? annotate.series : series.findIndex((s) => s.name === annotate.series);
      const v = series[si]?.values[annotate.index];
      if (v === null || v === void 0) return null;
      const px = xs(annotate.index);
      const py = ys(v);
      return /* @__PURE__ */ jsx(
        Annotation,
        {
          x: px,
          y: py,
          tx: px + annotate.dx,
          ty: py + annotate.dy,
          text: annotate.text,
          width: annotate.width,
          align: annotate.align
        }
      );
    })()
  ] });
}
export {
  LineChart
};
