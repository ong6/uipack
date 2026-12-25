import { type Format, type ChartSize } from "./shared";
import { type ChartCallout } from "./Annotation";
export interface BarDatum {
    label: string;
    value: number;
    /** Draws this bar in the accent and the rest in context grey. */
    highlight?: boolean;
}
export interface BarChartProps extends ChartSize {
    data: readonly BarDatum[];
    /** `horizontal` ranks with labels on the left; `vertical` columns with labels below. */
    orientation?: "horizontal" | "vertical";
    /** Default: `desc` for horizontal, `none` for vertical. */
    sort?: "desc" | "asc" | "none";
    format?: Format;
    /** Value-axis domain. Default: zero to the largest value. */
    domain?: [number, number];
    /** A reference line, such as an average or a target. */
    reference?: {
        value: number;
        label: string;
    };
    /** Annotate one bar (by label). */
    callout?: ChartCallout & {
        label: string;
    };
    /** Accessible summary. Defaults to the labels and values. */
    alt?: string;
}
/** Ranked horizontal bars or vertical columns, value at the tip, one optional highlight. */
export declare function BarChart({ data, orientation, sort, format, domain, reference, callout, alt, width, height, }: BarChartProps): import("react").JSX.Element;
