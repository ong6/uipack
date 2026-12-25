"use client";
// src/deck/consulting/charts/shared.tsx
import { useGrown } from "../hooks.js";
import { CX_TYPE, formatValue } from "../scale.js";
import { jsx } from "react/jsx-runtime";
var defaultFormat = (v) => formatValue(v, { decimals: Number.isInteger(v) ? 0 : 1 });
var fill = {
  accent: "var(--uipack-cx-accent)",
  context: "var(--uipack-cx-context)",
  total: "var(--uipack-cx-total)",
  good: "var(--uipack-cx-good)",
  bad: "var(--uipack-cx-bad)",
  series: (i) => `var(--uipack-cx-s${i % 4 + 1})`,
  seriesInk: (i) => `var(--uipack-cx-s${i % 4 + 1}-ink)`
};
function Frame({
  size,
  label,
  className,
  children
}) {
  const grown = useGrown();
  const { ref, style, width, height } = size;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      className: ["uipack-cx-chart", className].filter(Boolean).join(" "),
      style,
      "data-grown": grown ? "" : void 0,
      children: /* @__PURE__ */ jsx(
        "svg",
        {
          className: "uipack-cx-svg",
          width,
          height,
          viewBox: `0 0 ${width} ${height}`,
          preserveAspectRatio: "xMidYMid meet",
          role: "img",
          "aria-label": label,
          children
        }
      )
    }
  );
}
var growStyle = (origin, delay = 0) => ({ transformOrigin: origin, "--uipack-cx-delay": `${delay}ms` });
function Text({
  x,
  y,
  size = CX_TYPE.label,
  anchor = "start",
  weight,
  muted,
  baseline = "central",
  halo,
  children,
  className
}) {
  return /* @__PURE__ */ jsx(
    "text",
    {
      x,
      y,
      fontSize: Math.max(size, CX_TYPE.min),
      textAnchor: anchor,
      dominantBaseline: baseline,
      className: [
        "uipack-cx-t",
        muted && "uipack-cx-t--muted",
        weight && "uipack-cx-t--strong",
        halo && "uipack-cx-halo",
        className
      ].filter(Boolean).join(" "),
      children
    }
  );
}
function Lines({
  x,
  y,
  lines,
  size = CX_TYPE.label,
  anchor = "middle",
  weight,
  muted,
  top
}) {
  const lh = size * 1.2;
  const y0 = top ? y + size * 0.8 : y - (lines.length - 1) * lh / 2;
  return /* @__PURE__ */ jsx(
    "text",
    {
      x,
      y: y0,
      fontSize: Math.max(size, CX_TYPE.min),
      textAnchor: anchor,
      dominantBaseline: top ? "auto" : "central",
      className: ["uipack-cx-t", muted && "uipack-cx-t--muted", weight && "uipack-cx-t--strong"].filter(Boolean).join(" "),
      children: lines.map((l, i) => /* @__PURE__ */ jsx("tspan", { x, dy: i === 0 ? 0 : lh, children: l }, i))
    }
  );
}
export {
  Frame,
  Lines,
  Text,
  defaultFormat,
  fill,
  growStyle
};
