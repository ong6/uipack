"use client";
// src/deck/consulting/charts/Waterfall.tsx
import { useChartSize } from "../hooks.js";
import {
  CX_TYPE,
  bandLayout,
  barPath,
  linearScale,
  waterfallBars,
  wrapToWidth,
  zeroBasedDomain
} from "../scale.js";
import { defaultFormat, fill, Frame, growStyle, Lines } from "./shared.js";
import { Annotation } from "./Annotation.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Waterfall({
  steps,
  format = defaultFormat,
  goodDirection = "up",
  domain,
  callout,
  alt,
  width,
  height
}) {
  const size = useChartSize({ width, height });
  const W = size.width;
  const H = size.height;
  const bars = waterfallBars([...steps]);
  const levels = bars.flatMap((b) => [b.from, b.to]);
  const dom = domain ?? zeroBasedDomain(levels);
  const broken = dom[0] > 0;
  const bandsProbe = bandLayout(bars.length, 0, W, 0.62, 76);
  const wrapped = bars.map((b) => wrapToWidth(b.label, CX_TYPE.label, (bandsProbe[0]?.size ?? W) - 6, 2));
  const bottom = Math.max(...wrapped.map((l) => l.length)) * CX_TYPE.label * 1.2 + 22;
  const top = 40;
  const y = linearScale(dom, [H - bottom, top]);
  const base = y(dom[0]);
  const label = alt ?? `Waterfall. ${bars.map((b) => `${b.label}: ${b.kind === "total" ? format(b.value) : (b.value >= 0 ? "+" : "") + format(b.value)}`).join("; ")}.`;
  const show = (b) => b.kind === "total" ? format(b.value) : `${b.value > 0 ? "+" : ""}${format(b.value)}`;
  return /* @__PURE__ */ jsxs(Frame, { size, label, children: [
    bars.map((b, i) => {
      const band = bandsProbe[i];
      const next = bandsProbe[i + 1];
      const good = b.kind !== "total" && b.value >= 0 === (goodDirection === "up");
      const colour = b.kind === "total" ? fill.total : good ? fill.good : fill.bad;
      const yTop = y(Math.max(b.from, b.to));
      const yBot = b.kind === "total" ? base : y(Math.min(b.from, b.to));
      const h = Math.max(2, yBot - yTop);
      const labelY = yTop - 18;
      return /* @__PURE__ */ jsxs("g", { "data-kind": b.kind, children: [
        b.kind === "total" ? /* @__PURE__ */ jsx(
          "path",
          {
            className: "uipack-cx-grow",
            "data-axis": "y",
            style: { ...growStyle("50% 100%", i * 60), fill: colour },
            d: barPath("vertical", base, yTop, band.markStart, band.mark),
            children: /* @__PURE__ */ jsx("title", { children: `${b.label}: ${show(b)}` })
          }
        ) : /* @__PURE__ */ jsx(
          "rect",
          {
            className: "uipack-cx-grow",
            "data-axis": "y",
            style: { ...growStyle(b.kind === "up" ? "50% 100%" : "50% 0%", i * 60), fill: colour },
            x: band.markStart,
            y: yTop,
            width: band.mark,
            height: h,
            rx: 2,
            children: /* @__PURE__ */ jsx("title", { children: `${b.label}: ${show(b)}` })
          }
        ),
        broken && b.kind === "total" && /* @__PURE__ */ jsx(
          "path",
          {
            className: "uipack-cx-break",
            d: `M${band.markStart - 4} ${base - 18}l${band.mark + 8} -10M${band.markStart - 4} ${base - 8}l${band.mark + 8} -10`
          }
        ),
        next && /* @__PURE__ */ jsx(
          "line",
          {
            className: "uipack-cx-connector",
            x1: band.markStart + band.mark,
            x2: next.markStart,
            y1: y(b.to),
            y2: y(b.to)
          }
        ),
        /* @__PURE__ */ jsxs(
          "text",
          {
            x: band.centre,
            y: labelY,
            fontSize: CX_TYPE.value,
            textAnchor: "middle",
            dominantBaseline: "central",
            className: "uipack-cx-t uipack-cx-t--strong uipack-cx-halo",
            children: [
              b.kind !== "total" && /* @__PURE__ */ jsx("tspan", { className: "uipack-cx-arrow", "aria-hidden": "true", children: b.value >= 0 ? "\u25B2 " : "\u25BC " }),
              show(b)
            ]
          }
        ),
        /* @__PURE__ */ jsx(Lines, { x: band.centre, y: H - bottom + 10, lines: wrapped[i], top: true, weight: b.kind === "total" ? 600 : void 0 })
      ] }, `${b.label}-${i}`);
    }),
    /* @__PURE__ */ jsx("line", { className: "uipack-cx-axis", x1: 0, x2: W, y1: base, y2: base }),
    callout && (() => {
      const i = bars.findIndex((b2) => b2.label === callout.label);
      if (i < 0) return null;
      const b = bars[i];
      const px = bandsProbe[i].centre;
      const py = (y(b.from) + y(b.to)) / 2;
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
  Waterfall
};
