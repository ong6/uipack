import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { markerIndex, xDomainOf } from "./x-domain";

export interface SeriesChartPoint {
  /**
   * X-axis key. Keys are drawn in the order given ("Jul", "Aug", "Sep"); several series merge by
   * first appearance. Only when every key is a number or an ISO date ("2026-10-19") are they sorted.
   */
  x: string;
  /** Numeric value at x, or null for missing data. */
  y: number | null;
}

export interface SeriesChartSeries {
  id: string;
  label: string;
  points: SeriesChartPoint[];
  /** Optional CSS color or custom property; defaults to --ui-data-* palette slot. */
  color?: string;
  /** Dashed stroke (e.g. benchmark or reference curve). */
  dashed?: boolean;
  /** Soft shaded area between the curve and baseline (useful for drawdown or area charts). */
  area?: boolean;
  /** Stroke width in px (default 2, or 1.6 for dashed). */
  strokeWidth?: number;
  /** Starts hidden in the interactive legend when true. */
  hiddenByDefault?: boolean;
}

export interface SeriesChartMarker {
  /**
   * X-axis key where a vertical annotation line should sit. With dates or numbers it may fall
   * between two points, and sits on the next one; with names it must match points[].x.
   */
  x: string;
  /** Short label placed at the top of the marker line. */
  label: string;
}

export interface SeriesChartProps {
  series: SeriesChartSeries[];
  title?: string;
  subtitle?: string;
  /** Optional slot on the top-right of the chart header (e.g. range or mode switches). */
  controls?: ReactNode;
  /** Optional slot along the bottom edge of the chart frame (e.g. summary strip). */
  footer?: ReactNode;
  /** Optional vertical event markers anchored to X keys (e.g. regime or fee-model change). */
  markers?: SeriesChartMarker[];
  /** Reference baseline value (default 0). Pass null to omit baseline emphasis. */
  baseline?: number | null;
  /** Format values for the Y-axis and live readout. */
  formatValue?: (value: number) => string;
  /** Format X-axis tick labels. */
  formatX?: (x: string) => string;
  /** Format the active X label in the live readout bar. */
  formatTooltipX?: (x: string) => string;
  /** Apply --ui-data-pos / --ui-data-neg colors to readout values relative to baseline. */
  signedValues?: boolean;
  /** Plot height in px, axis included, up to 820px wide; a wider plot grows with its width (default 276). */
  height?: number;
  /** Enable clicking legend chips to toggle individual series (default true). */
  interactiveLegend?: boolean;
  /** Optional externally highlighted series ID (e.g. hovered row in an adjacent table). */
  highlightedId?: string | null;
  /** Optional callback notified whenever the set of visible series IDs changes. */
  onVisibleIdsChange?: (visibleIds: string[]) => void;
  /** Accessible label for the SVG plot. */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_PALETTE = [
  "var(--ui-data-pos)",
  "var(--ui-data-2)",
  "var(--ui-data-3)",
  "var(--ui-data-1)",
  "var(--ui-data-neg)",
  "var(--ui-data-4)",
] as const;

/** The width drawn before the browser measures one (the server, the first client render). */
const DEFAULT_WIDTH = 820;
const COMPACT_BREAKPOINT = 520;
/** One character of the axis' 12px mono text, in px. */
const TICK_CHAR = 7.3;
const PAD_TOP = 16;
const PAD_BOTTOM = 32;

function defaultFormatValue(v: number): string {
  return v.toFixed(1);
}

function niceTicks(minVal: number, maxVal: number, targetCount = 5): number[] {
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
  const ticks: number[] = [];
  const maxSteps = 12;
  for (let i = 0; i <= maxSteps; i += 1) {
    const val = Number((start + i * step).toFixed(6));
    ticks.push(val);
    if (val >= end - step * 1e-6) break;
  }
  return ticks;
}

function pickXTicks(xs: string[], maxTicks = 6): number[] {
  const n = xs.length;
  if (n === 0) return [];
  if (n <= maxTicks) return xs.map((_, i) => i);
  const indices = new Set<number>([0, n - 1]);
  const slots = maxTicks - 1;
  for (let i = 1; i < slots; i += 1) {
    indices.add(Math.round((i / slots) * (n - 1)));
  }
  return [...indices].sort((a, b) => a - b);
}

export function SeriesChart({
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
  className,
}: SeriesChartProps) {
  const uid = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  // The plot is drawn at the width it is shown at, one unit to a px, so its text keeps one size.
  const [viewWidth, setViewWidth] = useState(DEFAULT_WIDTH);
  const compact = viewWidth < COMPACT_BREAKPOINT;
  const [userOverrides, setUserOverrides] = useState<Map<string, boolean>>(() => new Map());
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // The content box: the width inside the stage's padding, which the plot fills.
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[entries.length - 1]?.contentRect.width ?? 0);
      if (width > 0) setViewWidth(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The first line is the fallback if every series starts hidden or a data refresh
  // removes the only visible line. The legend and callbacks must see that same choice.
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
      const pointMap = new Map<string, number | null>();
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

  // Ordered over every series, then cut to the visible ones, so hiding one never reorders the rest.
  const xDomain = useMemo(() => {
    const shown = new Set(visibleSeries.flatMap((s) => s.points.map((pt) => pt.x)));
    return xDomainOf(series).filter((x) => shown.has(x));
  }, [series, visibleSeries]);

  const activeIndex =
    hoverIndex !== null && hoverIndex >= 0 && hoverIndex < xDomain.length ? hoverIndex : Math.max(0, xDomain.length - 1);
  const activeX = xDomain[activeIndex] ?? "";

  const svgHeight = compact
    ? Math.max(210, Math.round(height * 0.8))
    : Math.round(height * Math.max(1, viewWidth / DEFAULT_WIDTH));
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
    // Room beyond the data, but never across zero: a count has no negative ticks.
    const low = min >= 0 ? Math.max(0, min - pad * 0.4) : min - pad * 0.4;
    const high = max <= 0 ? Math.min(0, max + pad * 0.4) : max + pad * 0.4;
    const ticks = niceTicks(low, high, 5);
    return {
      yTicks: ticks,
      yMin: ticks[0],
      yMax: ticks[ticks.length - 1],
    };
  }, [visibleSeries, baseline]);

  const toX = (idx: number) => {
    if (xDomain.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (xDomain.length - 1)) * plotW;
  };

  const toY = (val: number) => {
    const span = yMax - yMin || 1;
    return PAD_TOP + ((yMax - val) / span) * plotH;
  };

  const baseY =
    baseline !== null && Number.isFinite(baseline)
      ? Math.max(PAD_TOP, Math.min(PAD_TOP + plotH, toY(baseline)))
      : PAD_TOP + plotH;

  // As many labels as fit: the first and last sit inside the plot's ends, the others are centred.
  const xTickMax = compact ? 4 : 6;
  const widestTick = TICK_CHAR * Math.max(1, ...pickXTicks(xDomain, xTickMax).map((i) => formatX(xDomain[i]).length));
  const xTickCount = Math.max(2, Math.min(xTickMax, Math.floor(plotW / (widestTick * 1.5 + 8)) + 1));
  const xTickIndices = useMemo(() => pickXTicks(xDomain, xTickCount), [xDomain, xTickCount]);

  const resolvedMarkers = useMemo(() => {
    if (!markers || markers.length === 0 || xDomain.length < 2) return [];
    return markers
      .map((m) => {
        const idx = markerIndex(xDomain, m.x);
        if (idx <= 0 || idx >= xDomain.length - 1) return null;
        return { ...m, idx };
      })
      .filter((m): m is SeriesChartMarker & { idx: number } => m !== null);
  }, [markers, xDomain]);

  const seriesGeometry = useMemo(() => {
    const span = yMax - yMin || 1;
    const mapX = (idx: number) => (xDomain.length <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (xDomain.length - 1)) * plotW);
    const mapY = (val: number) => PAD_TOP + ((yMax - val) / span) * plotH;

    return visibleSeries.map((s) => {
      const segments: Array<Array<{ idx: number; x: number; y: number; val: number }>> = [];
      let current: Array<{ idx: number; x: number; y: number; val: number }> = [];

      for (let i = 0; i < xDomain.length; i += 1) {
        const val = s.pointMap.get(xDomain[i]);
        if (val !== undefined && val !== null && Number.isFinite(val)) {
          current.push({ idx: i, x: mapX(i), y: mapY(val), val });
        } else if (current.length > 0) {
          segments.push(current);
          current = [];
        }
      }
      if (current.length > 0) segments.push(current);

      const linePath = segments
        .map((seg) => seg.map((pt, j) => `${j === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(" "))
        .join(" ");

      const areaPath = s.area
        ? segments
            .filter((seg) => seg.length >= 2)
            .map((seg) => {
              const head = seg[0];
              const tail = seg[seg.length - 1];
              const top = seg.map((pt, j) => `${j === 0 ? "M" : "L"}${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(" ");
              return `${top} L${tail.x.toFixed(2)},${baseY.toFixed(2)} L${head.x.toFixed(2)},${baseY.toFixed(2)} Z`;
            })
            .join(" ")
        : "";

      const activeVal = activeX ? (s.pointMap.get(activeX) ?? null) : null;
      return {
        series: s,
        linePath,
        areaPath,
        activeVal,
        activePoint: activeVal !== null ? { x: mapX(activeIndex), y: mapY(activeVal) } : null,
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

  function toggleSeries(id: string) {
    if (!interactiveLegend) return;
    const currentlyHidden = hiddenIds.has(id);
    if (!currentlyHidden && visibleSeries.length <= 1) return;
    setUserOverrides((prev) => {
      const next = new Map(prev);
      // Keep a fallback selected when the reader turns another line on.
      if (currentlyHidden && visibleSeries.length === 1) next.set(visibleSeries[0].id, true);
      next.set(id, currentlyHidden);
      return next;
    });
  }

  function resetLegend() {
    setUserOverrides(new Map());
  }

  function handlePointerMove(e: PointerEvent<SVGSVGElement>) {
    if (xDomain.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * viewWidth;
    const frac = Math.max(0, Math.min(1, (relX - padLeft) / plotW));
    const idx = Math.round(frac * (xDomain.length - 1));
    setHoverIndex(idx);
  }

  function handleKeyDown(e: KeyboardEvent<SVGSVGElement>) {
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

  const activeLabel = activeX ? (formatTooltipX ?? formatX)(activeX) : "—";
  const rootClass = ["uipack-series", compact ? "uipack-series--compact" : "", className].filter(Boolean).join(" ");
  const activeHighlightId =
    focusedId && visibleSeries.some((s) => s.id === focusedId)
      ? focusedId
      : highlightedId && visibleSeries.some((s) => s.id === highlightedId)
        ? highlightedId
        : null;

  const layeredGeometry = useMemo(() => {
    if (!activeHighlightId) return seriesGeometry;
    return [...seriesGeometry].sort((a, b) => {
      if (a.series.id === activeHighlightId) return 1;
      if (b.series.id === activeHighlightId) return -1;
      return 0;
    });
  }, [seriesGeometry, activeHighlightId]);

  return (
    <div className={rootClass}>
      {title || subtitle || controls ? (
        <div className="uipack-series__head">
          <div className="uipack-series__titles">
            {title ? <h2 className="uipack-series__title">{title}</h2> : null}
            {subtitle ? <p className="uipack-series__subtitle">{subtitle}</p> : null}
          </div>
          {controls ? <div className="uipack-series__controls">{controls}</div> : null}
        </div>
      ) : null}

      <div className="uipack-series__readout" aria-live="polite">
        <span className="uipack-series__date">
          {!xDomain.length ? "No data" : hoverIndex !== null ? activeLabel : `Latest · ${activeLabel}`}
        </span>
        <div className="uipack-series__values">
          {readoutRows.map(({ series: s, activeVal }) => {
            const ref = baseline ?? 0;
            const signClass =
              signedValues && activeVal !== null
                ? activeVal > ref
                  ? "uipack-series__val--pos"
                  : activeVal < ref
                    ? "uipack-series__val--neg"
                    : ""
                : "";
            const datumClass = [
              "uipack-series__datum",
              activeHighlightId && activeHighlightId === s.id ? "uipack-series__datum--focus" : "",
              activeHighlightId && activeHighlightId !== s.id ? "uipack-series__datum--dim" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <span key={s.id} className={datumClass}>
                <span
                  className={`uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`}
                  style={{ color: s.color }}
                  aria-hidden="true"
                />
                <span className="uipack-series__datum-name">{s.label}</span>
                <span className={`uipack-series__datum-val ${signClass}`}>
                  {activeVal !== null ? formatValue(activeVal) : "—"}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="uipack-series__stage" ref={stageRef}>
        <svg
          className="uipack-series__svg"
          viewBox={`0 0 ${viewWidth} ${svgHeight}`}
          role="img"
          aria-label={ariaLabel ?? title ?? "Series chart"}
          tabIndex={xDomain.length ? 0 : undefined}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={() => setHoverIndex(null)}
          onKeyDown={handleKeyDown}
        >
          <defs>
            {seriesGeometry
              .filter((g) => g.series.area)
              .map((g) => (
                <linearGradient key={g.series.id} id={`${uid}-area-${g.series.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={g.series.color} stopOpacity="0.06" />
                  <stop offset="100%" stopColor={g.series.color} stopOpacity="0.26" />
                </linearGradient>
              ))}
          </defs>

          {yTicks.map((tick) => {
            const y = toY(tick);
            const isBaseline = baseline !== null && Math.abs(tick - baseline) < 1e-6;
            return (
              <g key={tick}>
                <line
                  className={isBaseline ? "uipack-series__baseline" : "uipack-series__grid"}
                  x1={padLeft}
                  x2={viewWidth - padRight}
                  y1={Number(y.toFixed(2))}
                  y2={Number(y.toFixed(2))}
                />
                <text
                  className={isBaseline ? "uipack-series__ytick uipack-series__ytick--base" : "uipack-series__ytick"}
                  x={viewWidth - padRight + 6}
                  y={Number((y + 4).toFixed(2))}
                  textAnchor="start"
                >
                  {formatValue(tick)}
                </text>
              </g>
            );
          })}

          {baseline !== null &&
          Number.isFinite(baseline) &&
          baseline >= yMin &&
          baseline <= yMax &&
          !yTicks.some((t) => Math.abs(t - baseline) < 1e-6) ? (
            <line
              className="uipack-series__baseline"
              x1={padLeft}
              x2={viewWidth - padRight}
              y1={Number(toY(baseline).toFixed(2))}
              y2={Number(toY(baseline).toFixed(2))}
            />
          ) : null}

          {xTickIndices.map((idx) => {
            const x = toX(idx);
            const anchor = idx === 0 ? "start" : idx === xDomain.length - 1 ? "end" : "middle";
            return (
              <g key={xDomain[idx]}>
                <line
                  className="uipack-series__xtick-mark"
                  x1={Number(x.toFixed(2))}
                  x2={Number(x.toFixed(2))}
                  y1={PAD_TOP + plotH}
                  y2={PAD_TOP + plotH + 4}
                />
                <text className="uipack-series__xtick" x={Number(x.toFixed(2))} y={PAD_TOP + plotH + 18} textAnchor={anchor}>
                  {formatX(xDomain[idx])}
                </text>
              </g>
            );
          })}

          {resolvedMarkers.map((marker) => {
            const mx = Number(toX(marker.idx).toFixed(2));
            const nearRight = marker.idx > xDomain.length * 0.72;
            return (
              <g key={`${marker.x}-${marker.label}`} className="uipack-series__marker">
                <line className="uipack-series__marker-line" x1={mx} x2={mx} y1={PAD_TOP} y2={PAD_TOP + plotH} />
                <text
                  className="uipack-series__marker-label"
                  x={nearRight ? mx - 5 : mx + 5}
                  y={PAD_TOP + 11}
                  textAnchor={nearRight ? "end" : "start"}
                >
                  {marker.label}
                </text>
              </g>
            );
          })}

          {layeredGeometry.map((g) => {
            if (!g.areaPath) return null;
            const dimmed = Boolean(activeHighlightId && activeHighlightId !== g.series.id);
            return (
              <path
                key={`${g.series.id}-area`}
                className={dimmed ? "uipack-series__area uipack-series__area--dim" : "uipack-series__area"}
                d={g.areaPath}
                fill={`url(#${uid}-area-${g.series.id})`}
              />
            );
          })}

          {layeredGeometry.map((g) => {
            if (!g.linePath) return null;
            const focused = activeHighlightId === g.series.id;
            const dimmed = Boolean(activeHighlightId && !focused);
            const baseStroke = g.series.strokeWidth ?? (g.series.dashed ? 1.6 : 2);
            const pathClass = [
              "uipack-series__path",
              focused ? "uipack-series__path--focus" : "",
              dimmed ? "uipack-series__path--dim" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <path
                key={g.series.id}
                className={pathClass}
                d={g.linePath}
                fill="none"
                stroke={g.series.color}
                strokeWidth={focused ? baseStroke + 0.9 : baseStroke}
                strokeDasharray={g.series.dashed ? "5 4" : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {xDomain.length > 0 ? (
            <line
              className={
                hoverIndex !== null ? "uipack-series__crosshair uipack-series__crosshair--active" : "uipack-series__crosshair"
              }
              x1={Number(toX(activeIndex).toFixed(2))}
              x2={Number(toX(activeIndex).toFixed(2))}
              y1={PAD_TOP}
              y2={PAD_TOP + plotH}
            />
          ) : null}

          {layeredGeometry.map((g) => {
            if (!g.activePoint) return null;
            const focused = activeHighlightId === g.series.id;
            const dimmed = Boolean(activeHighlightId && !focused);
            const baseR = hoverIndex !== null ? 4 : 3;
            return (
              <circle
                key={`${g.series.id}-dot`}
                className={dimmed ? "uipack-series__dot uipack-series__dot--dim" : "uipack-series__dot"}
                cx={Number(g.activePoint.x.toFixed(2))}
                cy={Number(g.activePoint.y.toFixed(2))}
                r={focused ? baseR + 1.2 : baseR}
                fill={g.series.color}
              />
            );
          })}
        </svg>
      </div>

      {resolvedSeries.length > 1 ? (
        <div className="uipack-series__legend" role="group" aria-label="Toggle chart series">
          {resolvedSeries.map((s) => {
            const visible = !hiddenIds.has(s.id);
            if (!interactiveLegend) {
              return (
                <span key={s.id} className="uipack-series__pill uipack-series__pill--static">
                  <span
                    className={`uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`}
                    style={{ color: s.color }}
                    aria-hidden="true"
                  />
                  <span>{s.label}</span>
                </span>
              );
            }
            return (
              <button
                key={s.id}
                type="button"
                className="uipack-series__pill"
                aria-pressed={visible}
                data-focused={activeHighlightId === s.id ? "true" : undefined}
                onClick={() => toggleSeries(s.id)}
                onMouseEnter={() => {
                  if (visible) setFocusedId(s.id);
                }}
                onMouseLeave={() => setFocusedId((cur) => (cur === s.id ? null : cur))}
                onFocus={() => {
                  if (visible) setFocusedId(s.id);
                }}
                onBlur={() => setFocusedId((cur) => (cur === s.id ? null : cur))}
              >
                <span
                  className={`uipack-series__swatch ${s.dashed ? "uipack-series__swatch--dashed" : ""}`}
                  style={{ color: s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
          {interactiveLegend && legendModified ? (
            <button type="button" className="uipack-series__reset" onClick={resetLegend}>
              Reset
            </button>
          ) : null}
        </div>
      ) : null}

      {footer ? <div className="uipack-series__footer">{footer}</div> : null}
    </div>
  );
}
