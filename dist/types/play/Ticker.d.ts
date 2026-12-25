export interface TickerProps {
    value: number;
    /** Formats every frame's number. Default: grouped, with no decimals. */
    format?: (n: number) => string;
    /** How long a change takes, in ms. Default `playTiming.base`. */
    duration?: number;
    /** Which edge the running number keeps to. Default `end`, for a column of figures. */
    align?: "start" | "end";
    className?: string;
}
/**
 * A number that rolls to its new value whenever `value` changes. The new value is in the page at
 * once and holds the width; the rolling copy is drawn over it, so nothing beside it moves and a
 * screen reader only ever meets the real number.
 */
export declare function Ticker({ value, format, duration, align, className }: TickerProps): import("react").JSX.Element;
