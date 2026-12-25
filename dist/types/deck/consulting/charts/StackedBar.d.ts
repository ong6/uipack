import { type Format, type ChartSize } from "./shared";
export interface StackedBarProps extends ChartSize {
    /** One entry per bar; `values` follow `series` order. */
    categories: readonly {
        label: string;
        values: readonly number[];
        highlight?: boolean;
    }[];
    /** Up to four series; fold the rest into "Other". */
    series: readonly string[];
    /** `percent` draws each bar as 100%. */
    mode?: "absolute" | "percent";
    orientation?: "vertical" | "horizontal";
    format?: Format;
    /** Format for values inside segments. Default: `format`. Percent mode shows shares. */
    segmentFormat?: Format;
    /** Show the total above each bar (absolute mode). Default true. */
    totals?: boolean;
    alt?: string;
}
/** Stacked bars (or 100% bars) with a legend, segment values where they fit and totals on top. */
export declare function StackedBar({ categories, series, mode, orientation, format, segmentFormat, totals, alt, width, height, }: StackedBarProps): import("react").JSX.Element;
