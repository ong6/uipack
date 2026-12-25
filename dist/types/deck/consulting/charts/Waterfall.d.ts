import { type WaterfallInput } from "../scale";
import { type Format, type ChartSize } from "./shared";
import { type ChartCallout } from "./Annotation";
export interface WaterfallProps extends ChartSize {
    /** Start total → deltas → end total. A total without `value` closes at the running level. */
    steps: readonly WaterfallInput[];
    format?: Format;
    /** Which direction is good: `up` for margin or revenue, `down` for cost. Colours follow it; signs and arrows show direction. */
    goodDirection?: "up" | "down";
    /** Value-axis domain. A start above zero truncates the totals, marked with a break. */
    domain?: [number, number];
    callout?: ChartCallout & {
        label: string;
    };
    alt?: string;
}
/** A bridge from a start total through signed deltas to an end total. */
export declare function Waterfall({ steps, format, goodDirection, domain, callout, alt, width, height, }: WaterfallProps): import("react").JSX.Element;
