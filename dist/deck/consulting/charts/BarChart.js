"use client";
// src/deck/consulting/charts/BarChart.tsx
import { useChartSize } from "../hooks.js";
import { CX_TYPE, bandLayout, barPath, linearScale, textWidth, wrapToWidth, zeroBasedDomain } from "../scale.js";
import { defaultFormat, fill, Frame, growStyle, Text, Lines } from "./shared.js";
import { Annotation } from "./Annotation.js";
import { jsx, jsxs } from "react/jsx-runtime";
function BarChart({
  data,
  orientation = "horizontal",
  sort,
  format = defaultFormat,
  domain,
  reference,
  callout,
  alt,
  width,
  height
}) {
  const size = useChartSize({ width, height });
  const W = size.width;
  const H = size.height;
  const order = sort ?? (orientation === "horizontal" ? "desc" : "none");
  const rows = [...data];
  if (order !== "none") rows.sort((a, b) => order === "desc" ? b.value - a.value : a.value - b.value);
  const emphasis = rows.some((d) => d.highlight);
  const colour = (d) => !emphasis || d.highlight ? fill.accent : fill.context;
  const values = rows.map((d) => d.value);
  const dom = domain ?? zeroBasedDomain(reference ? [...values, reference.value] : values);
  const label = alt ?? `Bar chart. ${rows.map((d) => `${d.label}: ${format(d.value)}`).join("; ")}.`;
  const valueW = Math.max(...rows.map((d) => textWidth(format(d.value), CX_TYPE.value, 600))) + 24;
  const refTop = reference ? 40 : 4;
  if (orientation === "horizontal") {
    const labelW = Math.min(Math.max(...rows.map((d) => textWidth(d.label, CX_TYPE.label))) + 20, W * 0.42);
    const x = linearScale(dom, [labelW, W - valueW]);
    const bands = bandLayout(rows.length, refTop, H - refTop - 6, 0.62, 36);
    const zero2 = x(Math.max(dom[0], Math.min(0, dom[1])));
    const refX = reference ? x(reference.value) : 0;
    const refHalf = reference ? textWidth(reference.label, CX_TYPE.tick) / 2 : 0;
    const refLabelX = reference ? Math.max(refHalf + 4, Math.min(W - refHalf - 4, refX)) : 0;
    return /* @__PURE__ */ jsxs(Frame, { size, label, children: [
      reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx("line", { x1: refX, x2: refX, y1: refTop - 8, y2: H - 4 }) }),
      rows.map((d, i) => {
        const b = bands[i];
        const end = x(d.value);
        const lines = wrapToWidth(d.label, CX_TYPE.label, labelW - 20, 2);
        return /* @__PURE__ */ jsxs("g", { children: [
          /* @__PURE__ */ jsx(Lines, { x: labelW - 16, y: b.centre, lines, anchor: "end", weight: d.highlight ? 600 : void 0 }),
          /* @__PURE__ */ jsx(
            "path",
            {
              className: "uipack-cx-grow",
              "data-axis": "x",
              style: { ...growStyle(d.value >= 0 ? "0% 50%" : "100% 50%", i * 40), fill: colour(d) },
              d: barPath("horizontal", zero2, end, b.markStart, b.mark),
              children: /* @__PURE__ */ jsx("title", { children: `${d.label}: ${format(d.value)}` })
            }
          ),
          /* @__PURE__ */ jsx(Text, { x: d.value >= 0 ? end + 10 : end - 10, y: b.centre, anchor: d.value >= 0 ? "start" : "end", weight: 600, halo: true, children: format(d.value) })
        ] }, d.label);
      }),
      /* @__PURE__ */ jsx("line", { className: "uipack-cx-axis", x1: zero2, x2: zero2, y1: refTop - 4, y2: H - 4 }),
      reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx(Text, { x: refLabelX, y: 14, size: CX_TYPE.tick, anchor: "middle", muted: true, halo: true, children: reference.label }) }),
      callout && (() => {
        const i = rows.findIndex((d) => d.label === callout.label);
        if (i < 0) return null;
        const px = x(rows[i].value);
        const py = bands[i].centre;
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
  const labelLines = rows.map((d) => d.label);
  const bandsProbe = bandLayout(rows.length, 0, W, 0.56, 64);
  const wrapped = labelLines.map((l) => wrapToWidth(l, CX_TYPE.label, (bandsProbe[0]?.size ?? W) - 8, 2));
  const bottom = Math.max(...wrapped.map((l) => l.length)) * CX_TYPE.label * 1.2 + 22;
  const top = 36;
  const y = linearScale(dom, [H - bottom, top]);
  const zero = y(Math.max(dom[0], Math.min(0, dom[1])));
  return /* @__PURE__ */ jsxs(Frame, { size, label, children: [
    reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx("line", { x1: 0, x2: W, y1: y(reference.value), y2: y(reference.value) }) }),
    rows.map((d, i) => {
      const b = bandsProbe[i];
      const end = y(d.value);
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx(
          "path",
          {
            className: "uipack-cx-grow",
            "data-axis": "y",
            style: { ...growStyle(d.value >= 0 ? "50% 100%" : "50% 0%", i * 40), fill: colour(d) },
            d: barPath("vertical", zero, end, b.markStart, b.mark),
            children: /* @__PURE__ */ jsx("title", { children: `${d.label}: ${format(d.value)}` })
          }
        ),
        /* @__PURE__ */ jsx(Text, { x: b.centre, y: d.value >= 0 ? end - 16 : end + 16, anchor: "middle", weight: 600, halo: true, children: format(d.value) }),
        /* @__PURE__ */ jsx(Lines, { x: b.centre, y: H - bottom + 10, lines: wrapped[i], top: true, weight: d.highlight ? 600 : void 0 })
      ] }, d.label);
    }),
    /* @__PURE__ */ jsx("line", { className: "uipack-cx-axis", x1: 0, x2: W, y1: zero, y2: zero }),
    reference && /* @__PURE__ */ jsx("g", { className: "uipack-cx-ref-line", children: /* @__PURE__ */ jsx(Text, { x: W - 4, y: Math.max(14, y(reference.value) - 16), size: CX_TYPE.tick, anchor: "end", muted: true, halo: true, children: reference.label }) }),
    callout && (() => {
      const i = rows.findIndex((d) => d.label === callout.label);
      if (i < 0) return null;
      const px = bandsProbe[i].centre;
      const py = y(rows[i].value);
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
  BarChart
};
