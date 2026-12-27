"use client";
// src/charts/SeriesChart.tsx
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { markerIndex, xDomainOf } from "./x-domain.js";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_PALETTE = [
  "var(--ui-data-pos)",
  "var(--ui-data-2)",
  "var(--ui-data-3)",
  "var(--ui-data-1)",
  "var(--ui-data-neg)",
  "var(--ui-data-4)"
];
var DEFAULT_WIDTH = 820;
var COMPACT_BREAKPOINT = 520;
var TICK_CHAR = 7.3;
var PAD_TOP = 16;
var PAD_BOTTOM = 32;
function defaultFormatValue(v) {
  return v.toFixed(1);
}
function niceTicks(minVal, maxVal, targetCount = 5) {
  const span = maxVal - minVal;
  if (!Number.isFinite(span) || span <= 0) {
    const center = Number.isFinite(minVal) ? minVal : 0;
    return [center - 1, center, center + 1];
  }
  const rawStep = span / Math.max(2, targetCount - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  let niceFactor = 1;
  if (normalized <= 1) niceFactor = 1;
  else if (normalized <= 2) niceFactor = 2;
  else if (normalized <= 2.5) niceFactor = 2.5;
  else if (normalized <= 5) niceFactor = 5;
  else niceFactor = 10;
  const step = niceFactor * magnitude;
  const start = Math.floor(minVal / step) * step;
  const end = Math.ceil(maxVal / step) * step;
  const ticks = [];
  const maxSteps = 12;
  for (let i = 0; i <= maxSteps; i += 1) {
    const val = Number((start + i * step).toFixed(6));
    ticks.push(val);
    if (val >= end - step * 1e-6) break;
  }
  return ticks;
}
function pickXTicks(xs, maxTicks = 6) {
  const n = xs.length;
  if (n === 0) return [];
  if (n <= maxTicks) return xs.map((_, i) => i);
  const indices = /* @__PURE__ */ new Set([0, n - 1]);
  const slots = maxTicks - 1;
  for (let i = 1; i < slots; i += 1) {
    indices.add(Math.round(i / slots * (n - 1)));
  }
  return [...indices].sort((a, b) => a - b);
}
function SeriesChart({
  series,
  title,
  subtitle,
  controls,
  footer,
  markers,
  baseline = 0,
  formatValue = defaultFormatValue,
  formatX = (x) => x,
  formatTooltipX,
  signedValues = false,
  height = 276,
  interactiveLegend = true,
  highlightedId = null,
  onVisibleIdsChange,
  ariaLabel,
  className
}) {
  const uid = useId();
  const stageRef = useRef(null);
  const [viewWidth, setViewWidth] = useState(DEFAULT_WIDTH);
  const compact = viewWidth < COMPACT_BREAKPOINT;
  const [userOverrides, setUserOverrides] = useState(() => /* @__PURE__ */ new Map());
  const [hoverIndex, setHoverIndex] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[entries.length - 1]?.contentRect.width ?? 0);
      if (width > 0) setViewWidth(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const defaultHidden = useMemo(() => {
    const ids = new Set(series.filter((s) => s.hiddenByDefault).map((s) => s.id));
    if (series.length && ids.size === series.length) ids.delete(series[0].id);
    return ids;
  }, [series]);
  const hiddenIds = useMemo(() => {
    const ids = new Set(defaultHidden);
    for (const s of series) {
      const visible = userOverrides.get(s.id);
      if (visible === true) ids.delete(s.id);
      if (visible === false) ids.add(s.id);
    }
    if (series.length && ids.size === series.length) ids.delete(series[0].id);
    return ids;
  }, [defaultHidden, series, userOverrides]);
  const resolvedSeries = useMemo(() => {
    let paletteIdx = 0;
    return series.map((s) => {
      let color = s.color;
      if (!color) {
        if (s.dashed) {
          color = "var(--ui-data-context)";
        } else {
          color = DEFAULT_PALETTE[paletteIdx % DEFAULT_PALETTE.length];
          paletteIdx += 1;
        }
      }
      const pointMap = /* @__PURE__ */ new Map();
      for (const pt of s.points) {
        pointMap.set(pt.x, pt.y !== null && Number.isFinite(pt.y) ? pt.y : null);
      }
      return { ...s, color, pointMap };
    });
  }, [series]);
  const visibleSeries = useMemo(() => resolvedSeries.filter((s) => !hiddenIds.has(s.id)), [resolvedSeries, hiddenIds]);
  const onVisibleIdsChangeRef = useRef(onVisibleIdsChange);
  useEffect(() => {
    onVisibleIdsChangeRef.current = onVisibleIdsChange;
  }, [onVisibleIdsChange]);
  const visibleIdKey = JSON.stringify(visibleSeries.map((s) => s.id));
  useEffect(() => {
    onVisibleIdsChangeRef.current?.(JSON.parse(visibleIdKey));
  }, [visibleIdKey]);
  const xDomain = useMemo(() => {
    const shown = new Set(visibleSeries.flatMap((s) => s.points.map((pt) => pt.x)));
    return xDomainOf(series).filter((x) => shown.has(x));
  }, [series, visibleSeries]);
  const activeIndex = hoverIndex !== null && hoverIndex >= 0 && hoverIndex < xDomain.length ? hoverIndex : Math.max(0, xDomain.length - 1);
  const activeX = xDomain[activeIndex] ?? "";
  const svgHeight = compact ? Math.max(210, Math.round(height * 0.8)) : Math.round(height * Math.max(1, viewWidth / DEFAULT_WIDTH));
  const padLeft = compact ? 6 : 12;
  const padRight = compact ? 62 : 72;
  const plotW = Math.max(40, viewWidth - padLeft - padRight);
  const plotH = Math.max(80, svgHeight - PAD_TOP - PAD_BOTTOM);
  const { yTicks, yMin, yMax } = useMemo(() => {
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    for (const s of visibleSeries) {
      for (const pt of s.points) {
        if (pt.y !== null && Number.isFinite(pt.y)) {
          if (pt.y < min) min = pt.y;
          if (pt.y > max) max = pt.y;
        }
      }
    }
    if (baseline !== null && Number.isFinite(baseline)) {
      if (baseline < min) min = baseline;
      if (baseline > max) max = baseline;
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      min = -1;
      max = 1;
    }
    const pad = (max - min) * 0.08 || 1;
    const low = min >= 0 ? Math.max(0, min - pad * 0.4) : min - pad * 0.4;
    const high = max <= 0 ? Math.min(0, max + pad * 0.4) : max + pad * 0.4;
    const ticks = niceTicks(low, high, 5);
    return {
      yTicks: ticks,
      yMin: ticks[0],
      yMax: ticks[ticks.length - 1]
    };
  }, [visibleSeries, baseline]);
  const toX = (idx) => {
    if (xDomain.length <= 1) return padLeft + plotW / 2;
    return padLeft + idx / (xDomain.length - 1) * plotW;
  };
  const toY = (val) => {
    const span = yMax - yMin || 1;
    return PAD_TOP + (yMax - val) / span * plotH;
  };
  const baseY = baseline !== null && Number.isFinite(baseline) ? Math.max(PAD_TOP, Math.min(PAD_TOP + plotH, toY(baseline))) : PAD_TOP + plotH;
  const xTickMax = compact ? 4 : 6;
  const widestTick = TICK_CHAR * Math.max(1, ...pickXTicks(xDomain, xTickMax).map((i) => formatX(xDomain[i]).length));
  const xTickCount = Math.max(2, Math.min(xTickMax, Math.floor(plotW / (widestTick * 1.5 + 8)) + 1));
  const xTickIndices = useMemo(() => pickXTicks(xDomain, xTickCount), [xDomain, xTickCount]);
  const resolvedMarkers = useMemo(() => {
    if (!markers || markers.length === 0 || xDomain.length < 2) return [];
    return markers.map((m) => {
      const idx = markerIndex(xDomain, m.x);
      if (idx <= 0 || idx >= xDomain.length - 1) return null;
      return { ...m, idx };
    }).filter((m) => m !== null);
  }, [markers, xDomain]);
  const seriesGeometry = useMemo(() => {
    const span = yMax - yMin || 1;
    const mapX = (idx) => xDomain.length <= 1 ? padLeft + plotW / 2 : padLeft + idx / (xDomain.length - 1) * plotW;
    const mapY = (val) => PAD_TOP + (yMax - val) / span * plotH;
    return visibleSeries.map((s) => {
      const segments = [];
      let current = [];
      for (let i = 0; i < xDomain.length; i += 1) {
        const val = s.pointMap.get(xDomain[i]);
        if (val !== void 0 && val !== null && Number.isFinite(val)) {
          current.push({ idx: i, x: mapX(i), y: mapY(val), val });
        } else if (current.length > 0) {
          segments.push(current);
          current = [];
        }
      }
      if (current.length > 0) segments.push(current);
      const linePath = segments.map((seg) => seg.map((pt, j) => `${j === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(" ")).join(" ");
      const areaPath = s.area ? segments.filter((seg) => seg.length >= 2).map((seg) => {
        const head = seg[0];
        const tail = seg[seg.length - 1];
        const top = seg.map((pt, j) => `${j === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(" ");
        return `${top} L${tail.x.toFixed(2)},${baseY.toFixed(2)} L${head.x.toFixed(2)},${baseY.toFixed(2)} Z`;
      }).join(" ") : "";
      const activeVal = activeX ? s.pointMap.get(activeX) ?? null : null;
      return {
        series: s,
        linePath,
        areaPath,
        activeVal,
        activePoint: activeVal !== null ? { x: mapX(activeIndex), y: mapY(activeVal) } : null
      };
    });
  }, [visibleSeries, xDomain, activeIndex, activeX, yMin, yMax, padLeft, plotW, plotH, baseY]);
  const readoutRows = useMemo(() => {
    return [...seriesGeometry].sort((a, b) => {
      if (a.activeVal === null && b.activeVal === null) return 0;
      if (a.activeVal === null) return 1;
      if (b.activeVal === null) return -1;
      return b.activeVal - a.activeVal;
    });
  }, [seriesGeometry]);
  function toggleSeries(id) {
    if (!interactiveLegend) return;
    const currentlyHidden = hiddenIds.has(id);
    if (!currentlyHidden && visibleSeries.length <= 1) return;
    setUserOverrides((prev) => {
      const next = new Map(prev);
      if (currentlyHidden && visibleSeries.length === 1) next.set(visibleSeries[0].id, true);
      next.set(id, currentlyHidden);
      return next;
    });
  }
  function resetLegend() {
    setUserOverrides(/* @__PURE__ */ new Map());
  }
  function handlePointerMove(e) {
    if (xDomain.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = (e.clientX - rect.left) / rect.width * viewWidth;
    const frac = Math.max(0, Math.min(1, (relX - padLeft) / plotW));
    const idx = Math.round(frac * (xDomain.length - 1));
    setHoverIndex(idx);
  }
  function handleKeyDown(e) {
    if (xDomain.length === 0) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHoverIndex(Math.max(0, activeIndex - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHoverIndex(Math.min(xDomain.length - 1, activeIndex + 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHoverIndex(0);
    } else if (e.key === "End" || e.key === "Escape") {
      e.preventDefault();
      setHoverIndex(null);
    }
  }
  const legendModified = series.some((s) => defaultHidden.has(s.id) !== hiddenIds.has(s.id));
  const activeLabel = activeX ? (formatTooltipX ?? formatX)(activeX) : "\u2014";
  const rootClass = ["uipack-series", compact ? "uipack-series--compact" : "", className].filter(Boolean).join(" ");
  const activeHighlightId = focusedId && visibleSeries.some((s) => s.id === focusedId) ? focusedId : highlightedId && visibleSeries.some((s) => s.id === highlightedId) ? highlightedId : null;
  const layeredGeometry = useMemo(() => {
    if (!activeHighlightId) return seriesGeometry;
    return [...seriesGeometry].sort((a, b) => {
      if (a.series.id === activeHighlightId) return 1;
      if (b.series.id === activeHighlightId) return -1;
      return 0;
    });
  }, [seriesGeometry, activeHighlightId]);
  return /* @__PURE__ */ jsxs("div", { className: rootClass, children: [
    title || subtitle || controls ? /* @__PURE__ */ jsxs("div", { className: "uipack-series__head", children: [
      /* @__PURE__ */ jsxs("div", { className: "uipack-series__titles", children: [
        title ? /* @__PURE__ */ jsx("h2", { className: "uipack-series__title", children: title }) : null,
        subtitle ? /* @__PURE__ */ jsx("p", { className: "uipack-series__subtitle", children: subtitle }) : null
      ] }),
      controls ? /* @__PURE__ */ jsx("div", { className: "uipack-series__controls", children: controls }) : null
    ] }) : null,
    /* @__PURE__ */ jsxs("div", { className: "uipack-series__readout", "aria-live": "polite", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-series__date", children: !xDomain.length ? "No data" : hoverIndex !== null ? activeLabel : `Latest \xB7 ${activeLabel}` }),
      /* @__PURE__ */ jsx("div", { className: "uipack-series__values", children: readoutRows.map(({ series: s, activeVal }) => {
        const ref = baseline ?? 0;
        const signClass = signedValues && activeVal !== null ? activeVal > ref ? "uipack-series__val--pos" : activeVal < ref ? "uipack-series__val--neg" : "" : "";
        const datumClass = [
          "uipack-series__datum",
          activeHighlightId && activeHighlightId === s.id ? "uipack-series__datum--focus" : "",
          activeHighlightId && activeHighlightId !== s.id ? "uipack-series__datum--dim" : ""
        ].filter(Boolean).join(" ");
        return /* @__PURE__ */ jsxs("span", { className: datumClass, children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: `uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`,
              style: { color: s.color },
              "aria-hidden": "true"
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "uipack-series__datum-name", children: s.label }),
          /* @__PURE__ */ jsx("span", { className: `uipack-series__datum-val ${signClass}`, children: activeVal !== null ? formatValue(activeVal) : "\u2014" })
        ] }, s.id);
      }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "uipack-series__stage", ref: stageRef, children: /* @__PURE__ */ jsxs(
      "svg",
      {
        className: "uipack-series__svg",
        viewBox: `0 0 ${viewWidth} ${svgHeight}`,
        role: "img",
        "aria-label": ariaLabel ?? title ?? "Series chart",
        tabIndex: xDomain.length ? 0 : void 0,
        onPointerMove: handlePointerMove,
        onPointerDown: handlePointerMove,
        onPointerLeave: () => setHoverIndex(null),
        onKeyDown: handleKeyDown,
        children: [
          /* @__PURE__ */ jsx("defs", { children: seriesGeometry.filter((g) => g.series.area).map((g) => /* @__PURE__ */ jsxs("linearGradient", { id: `${uid}-area-${g.series.id}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: g.series.color, stopOpacity: "0.06" }),
            /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: g.series.color, stopOpacity: "0.26" })
          ] }, g.series.id)) }),
          yTicks.map((tick) => {
            const y = toY(tick);
            const isBaseline = baseline !== null && Math.abs(tick - baseline) < 1e-6;
            return /* @__PURE__ */ jsxs("g", { children: [
              /* @__PURE__ */ jsx(
                "line",
                {
                  className: isBaseline ? "uipack-series__baseline" : "uipack-series__grid",
                  x1: padLeft,
                  x2: viewWidth - padRight,
                  y1: Number(y.toFixed(2)),
                  y2: Number(y.toFixed(2))
                }
              ),
              /* @__PURE__ */ jsx(
                "text",
                {
                  className: isBaseline ? "uipack-series__ytick uipack-series__ytick--base" : "uipack-series__ytick",
                  x: viewWidth - padRight + 6,
                  y: Number((y + 4).toFixed(2)),
                  textAnchor: "start",
                  children: formatValue(tick)
                }
              )
            ] }, tick);
          }),
          baseline !== null && Number.isFinite(baseline) && baseline >= yMin && baseline <= yMax && !yTicks.some((t) => Math.abs(t - baseline) < 1e-6) ? /* @__PURE__ */ jsx(
            "line",
            {
              className: "uipack-series__baseline",
              x1: padLeft,
              x2: viewWidth - padRight,
              y1: Number(toY(baseline).toFixed(2)),
              y2: Number(toY(baseline).toFixed(2))
            }
          ) : null,
          xTickIndices.map((idx) => {
            const x = toX(idx);
            const anchor = idx === 0 ? "start" : idx === xDomain.length - 1 ? "end" : "middle";
            return /* @__PURE__ */ jsxs("g", { children: [
              /* @__PURE__ */ jsx(
                "line",
                {
                  className: "uipack-series__xtick-mark",
                  x1: Number(x.toFixed(2)),
                  x2: Number(x.toFixed(2)),
                  y1: PAD_TOP + plotH,
                  y2: PAD_TOP + plotH + 4
                }
              ),
              /* @__PURE__ */ jsx("text", { className: "uipack-series__xtick", x: Number(x.toFixed(2)), y: PAD_TOP + plotH + 18, textAnchor: anchor, children: formatX(xDomain[idx]) })
            ] }, xDomain[idx]);
          }),
          resolvedMarkers.map((marker) => {
            const mx = Number(toX(marker.idx).toFixed(2));
            const nearRight = marker.idx > xDomain.length * 0.72;
            return /* @__PURE__ */ jsxs("g", { className: "uipack-series__marker", children: [
              /* @__PURE__ */ jsx("line", { className: "uipack-series__marker-line", x1: mx, x2: mx, y1: PAD_TOP, y2: PAD_TOP + plotH }),
              /* @__PURE__ */ jsx(
                "text",
                {
                  className: "uipack-series__marker-label",
                  x: nearRight ? mx - 5 : mx + 5,
                  y: PAD_TOP + 11,
                  textAnchor: nearRight ? "end" : "start",
                  children: marker.label
                }
              )
            ] }, `${marker.x}-${marker.label}`);
          }),
          layeredGeometry.map((g) => {
            if (!g.areaPath) return null;
            const dimmed = Boolean(activeHighlightId && activeHighlightId !== g.series.id);
            return /* @__PURE__ */ jsx(
              "path",
              {
                className: dimmed ? "uipack-series__area uipack-series__area--dim" : "uipack-series__area",
                d: g.areaPath,
                fill: `url(#${uid}-area-${g.series.id})`
              },
              `${g.series.id}-area`
            );
          }),
          layeredGeometry.map((g) => {
            if (!g.linePath) return null;
            const focused = activeHighlightId === g.series.id;
            const dimmed = Boolean(activeHighlightId && !focused);
            const baseStroke = g.series.strokeWidth ?? (g.series.dashed ? 1.6 : 2);
            const pathClass = [
              "uipack-series__path",
              focused ? "uipack-series__path--focus" : "",
              dimmed ? "uipack-series__path--dim" : ""
            ].filter(Boolean).join(" ");
            return /* @__PURE__ */ jsx(
              "path",
              {
                className: pathClass,
                d: g.linePath,
                fill: "none",
                stroke: g.series.color,
                strokeWidth: focused ? baseStroke + 0.9 : baseStroke,
                strokeDasharray: g.series.dashed ? "5 4" : void 0,
                strokeLinecap: "round",
                strokeLinejoin: "round"
              },
              g.series.id
            );
          }),
          xDomain.length > 0 ? /* @__PURE__ */ jsx(
            "line",
            {
              className: hoverIndex !== null ? "uipack-series__crosshair uipack-series__crosshair--active" : "uipack-series__crosshair",
              x1: Number(toX(activeIndex).toFixed(2)),
              x2: Number(toX(activeIndex).toFixed(2)),
              y1: PAD_TOP,
              y2: PAD_TOP + plotH
            }
          ) : null,
          layeredGeometry.map((g) => {
            if (!g.activePoint) return null;
            const focused = activeHighlightId === g.series.id;
            const dimmed = Boolean(activeHighlightId && !focused);
            const baseR = hoverIndex !== null ? 4 : 3;
            return /* @__PURE__ */ jsx(
              "circle",
              {
                className: dimmed ? "uipack-series__dot uipack-series__dot--dim" : "uipack-series__dot",
                cx: Number(g.activePoint.x.toFixed(2)),
                cy: Number(g.activePoint.y.toFixed(2)),
                r: focused ? baseR + 1.2 : baseR,
                fill: g.series.color
              },
              `${g.series.id}-dot`
            );
          })
        ]
      }
    ) }),
    resolvedSeries.length > 1 ? /* @__PURE__ */ jsxs("div", { className: "uipack-series__legend", role: "group", "aria-label": "Toggle chart series", children: [
      resolvedSeries.map((s) => {
        const visible = !hiddenIds.has(s.id);
        if (!interactiveLegend) {
          return /* @__PURE__ */ jsxs("span", { className: "uipack-series__pill uipack-series__pill--static", children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                className: `uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`,
                style: { color: s.color },
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsx("span", { children: s.label })
          ] }, s.id);
        }
        return /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "uipack-series__pill",
            "aria-pressed": visible,
            "data-focused": activeHighlightId === s.id ? "true" : void 0,
            onClick: () => toggleSeries(s.id),
            onMouseEnter: () => {
              if (visible) setFocusedId(s.id);
            },
            onMouseLeave: () => setFocusedId((cur) => cur === s.id ? null : cur),
            onFocus: () => {
              if (visible) setFocusedId(s.id);
            },
            onBlur: () => setFocusedId((cur) => cur === s.id ? null : cur),
            children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: `uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`,
                  style: { color: s.color },
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsx("span", { children: s.label })
            ]
          },
          s.id
        );
      }),
      interactiveLegend && legendModified ? /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-series__reset", onClick: resetLegend, children: "Reset" }) : null
    ] }) : null,
    footer ? /* @__PURE__ */ jsx("div", { className: "uipack-series__footer", children: footer }) : null
  ] });
}
export {
  SeriesChart
};
