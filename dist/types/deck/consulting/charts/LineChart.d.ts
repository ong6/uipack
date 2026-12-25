import { type Format, type ChartSize } from "./shared";
import { type ChartCallout } from "./Annotation";
export interface LineSeries {
    name: string;
    values: readonly (number | null)[];
    /** Draws this series in the accent and the others in grey. */
    highlight?: boolean;
}
export interface LineChartProps extends ChartSize {
    /** Category labels along x (periods). */
    x: readonly string[];
    /** One to four series. */
    series: readonly LineSeries[];
    format?: Format;
    /** Tick format; defaults to `format`. */
    tickFormat?: Format;
    domain?: [number, number];
    /** A reference line, such as the index base or a target. */
    reference?: {
        value: number;
        label: string;
    };
    /** One annotated point: series (name or index), the x index, and where the text goes. */
    annotate?: ChartCallout & {
        series: string | number;
        index: number;
    };
    alt?: string;
}
/** One to four lines over periods, with end labels, a reference line and one annotated point. */
export declare function LineChart({ x: periods, series, format, tickFormat, domain, reference, annotate, alt, width, height, }: LineChartProps): import("react").JSX.Element;
