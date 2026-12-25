import { type ReactNode } from "react";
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
export declare function SeriesChart({ series, title, subtitle, controls, footer, markers, baseline, formatValue, formatX, formatTooltipX, signedValues, height, interactiveLegend, highlightedId, onVisibleIdsChange, ariaLabel, className, }: SeriesChartProps): import("react").JSX.Element;
