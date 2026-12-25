// src/charts/TrendSparkline.tsx
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function resolveToneClass(tone, values, baseline) {
  if (tone !== "auto") return `uipack-spark--${tone}`;
  if (values.length === 0) return "uipack-spark--neutral";
  const last = values[values.length - 1];
  const ref = baseline ?? values[0];
  if (last > ref) return "uipack-spark--pos";
  if (last < ref) return "uipack-spark--neg";
  return "uipack-spark--neutral";
}
function TrendSparkline({
  values,
  width = 76,
  height = 22,
  baseline,
  tone = "auto",
  fill = true,
  strokeWidth = 1.5,
  label,
  className
}) {
  const gradId = useId();
  const finite = values.filter((v) => Number.isFinite(v));
  const toneClass = resolveToneClass(tone, finite, baseline);
  const rootClass = ["uipack-spark", toneClass, className].filter(Boolean).join(" ");
  if (finite.length < 2) {
    return /* @__PURE__ */ jsx(
      "svg",
      {
        className: rootClass,
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        role: label ? "img" : void 0,
        "aria-label": label,
        "aria-hidden": label ? void 0 : true,
        children: /* @__PURE__ */ jsx(
          "line",
          {
            className: "uipack-spark__base",
            x1: 2,
            x2: width - 2,
            y1: height / 2,
            y2: height / 2
          }
        )
      }
    );
  }
  const padX = 2.5;
  const padY = 3;
  const plotW = Math.max(1, width - padX * 2);
  const plotH = Math.max(1, height - padY * 2);
  let min = Math.min(...finite);
  let max = Math.max(...finite);
  if (baseline !== void 0 && Number.isFinite(baseline)) {
    min = Math.min(min, baseline);
    max = Math.max(max, baseline);
  }
  const span = max - min || 1;
  const toX = (i) => padX + i / (finite.length - 1) * plotW;
  const toY = (v) => padY + (max - v) / span * plotH;
  const coords = finite.map((v, i) => [toX(i), toY(v)]);
  const linePath = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const baseVal = baseline !== void 0 && Number.isFinite(baseline) ? baseline : min;
  const baseY = toY(baseVal);
  const firstCoord = coords[0];
  const lastCoord = coords[coords.length - 1];
  const areaPath = `${linePath} L${lastCoord[0].toFixed(2)},${baseY.toFixed(2)} L${firstCoord[0].toFixed(2)},${baseY.toFixed(2)} Z`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: rootClass,
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      children: [
        fill ? /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
          /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "currentColor", stopOpacity: "0.18" }),
          /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "currentColor", stopOpacity: "0.01" })
        ] }) }) : null,
        baseline !== void 0 && Number.isFinite(baseline) ? /* @__PURE__ */ jsx(
          "line",
          {
            className: "uipack-spark__base",
            x1: padX,
            x2: width - padX,
            y1: Number(baseY.toFixed(2)),
            y2: Number(baseY.toFixed(2))
          }
        ) : null,
        fill ? /* @__PURE__ */ jsx("path", { className: "uipack-spark__area", d: areaPath, fill: `url(#${gradId})` }) : null,
        /* @__PURE__ */ jsx(
          "path",
          {
            className: "uipack-spark__line",
            d: linePath,
            fill: "none",
            strokeWidth,
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsx(
          "circle",
          {
            className: "uipack-spark__dot",
            cx: Number(lastCoord[0].toFixed(2)),
            cy: Number(lastCoord[1].toFixed(2)),
            r: 2
          }
        )
      ]
    }
  );
}
export {
  TrendSparkline
};
