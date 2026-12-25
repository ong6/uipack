/** The smallest text allowed on a slide, in canvas pixels (≈14px at 1366 wide). A literal, not
 * `CX_TYPE.min`: bundlers keep a module-level property read, which would keep this module alive. */
export declare const MIN_TEXT_PX = 20;
/** Canvas-pixel type sizes. Nothing on a consulting slide is smaller than `min`. */
export declare const CX_TYPE: {
    readonly min: 20;
    readonly tick: 20;
    readonly label: 22;
    readonly value: 22;
    readonly callout: 22;
    readonly quadrant: 20;
};
export interface LinearScale {
    (value: number): number;
    domain: [number, number];
    range: [number, number];
    invert: (px: number) => number;
}
/** Maps `domain` onto `range` linearly. A zero-width domain maps everything to the range start. */
export declare function linearScale(domain: [number, number], range: [number, number]): LinearScale;
/** A "nice" step (1, 2, 2.5 or 5 × 10^n) that splits `span` into about `count` parts. */
export declare function niceStep(span: number, count?: number): number;
/** Round numbers that cover `[min, max]`: the extended domain and its ticks. */
export declare function niceTicks(min: number, max: number, count?: number): {
    domain: [number, number];
    ticks: number[];
};
/** Domain that always includes zero (bars grow from a zero baseline). */
export declare function zeroBasedDomain(values: number[]): [number, number];
export interface Band {
    index: number;
    /** Start of the band slot. */
    start: number;
    /** Width of the whole slot. */
    size: number;
    /** Start of the mark centred in the slot. */
    markStart: number;
    /** Mark thickness: a share of the slot, capped. */
    mark: number;
    centre: number;
}
/**
 * Splits `length` into `count` equal slots and centres a mark of `fill` × slot in each, capped at
 * `maxMark` so bars never fill their slot (the leftover is air).
 */
export declare function bandLayout(count: number, start: number, length: number, fill?: number, maxMark?: number): Band[];
export interface WaterfallInput {
    label: string;
    /** A delta, or for a total the level itself. Omit on a total to close at the running level. */
    value?: number;
    total?: boolean;
}
export interface WaterfallBar {
    label: string;
    kind: "total" | "up" | "down";
    /** The value shown: the level for totals, the signed delta otherwise. */
    value: number;
    /** Level before and after this bar. For totals, `from` is 0. */
    from: number;
    to: number;
}
/** Turns start → deltas → end into floating bars. Totals reset the running level. */
export declare function waterfallBars(steps: WaterfallInput[]): WaterfallBar[];
export interface StackSegment {
    series: number;
    value: number;
    /** Cumulative start and end along the value axis (shares in percent mode). */
    from: number;
    to: number;
    /** Share of the category total, 0–1. */
    share: number;
}
/** Stacks one category's values. `percent` rescales the stack to 0–100. Negative values count as 0. */
export declare function stackSegments(values: number[], percent?: boolean): StackSegment[];
/** A Harvey level as whole quarters, 0 (empty) to 4 (full). */
export declare const harveyQuarters: (level: number) => number;
/**
 * The filled wedge of a Harvey ball: `level` quarters of a circle of radius `r` centred on (cx, cy),
 * clockwise from 12 o'clock. Returns "" for 0 and a full circle path for 4.
 */
export declare function harveyWedge(level: number, cx: number, cy: number, r: number): string;
/** Bubble radius with area proportional to `size`. */
export declare function bubbleRadius(size: number, maxSize: number, maxRadius: number, minRadius?: number): number;
/**
 * A bar with a 4px-style rounded data end and a square baseline end. Horizontal bars run from x0
 * to x1 (either direction); vertical bars from y0 (baseline) to y1.
 */
export declare function barPath(orientation: "horizontal" | "vertical", base: number, end: number, crossStart: number, thickness: number, radius?: number): string;
/**
 * Estimated rendered width of `text` at `size` in a UI sans. Errs wide, so labels placed with it
 * do not collide. Used only for layout; nothing is clipped to it.
 */
export declare function textWidth(text: string, size: number, weight?: 400 | 600): number;
/** Greedy word wrap to `maxWidth`, at most `maxLines` lines (the last line keeps the overflow). */
export declare function wrapToWidth(text: string, size: number, maxWidth: number, maxLines?: number): string[];
/**
 * Spreads labels that want to sit at `ys` (in order of any kind) so neighbours are at least `gap`
 * apart, staying inside [min, max]. Returns the placed positions in the input order.
 */
export declare function spreadLabels(ys: number[], gap: number, min?: number, max?: number): number[];
export interface FormatOptions {
    decimals?: number;
    prefix?: string;
    suffix?: string;
    /** Always show a sign: "+1.2", "−0.4". Uses the true minus sign. */
    sign?: boolean;
    /** Compact thousands and millions: 1.2K, 3.4M. */
    compact?: boolean;
}
/** Formats a number for a slide: fixed decimals, thousands separators, a real minus sign. */
export declare function formatValue(value: number, options?: FormatOptions): string;
/** A formatter bound to options, for chart props. */
export declare const formatter: (options?: FormatOptions) => (v: number) => string;
