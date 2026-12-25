/** A 2px trend line in the de-emphasis grey, with the latest point in the accent. */
export declare function Sparkline({ values, width, height }: {
    values: readonly number[];
    width?: number;
    height?: number;
}): import("react").JSX.Element | null;
export interface KpiDelta {
    /** Signed text, as shown: "+22%", "−3.1 pts". */
    text: string;
    direction: "up" | "down" | "flat";
    /** Whether the move is good news. Sets the colour; the arrow and sign carry the direction. */
    sentiment?: "good" | "bad" | "neutral";
    /** Comparison period: "vs FY22". */
    period?: string;
}
export interface KpiItem {
    label: string;
    value: string;
    /** Small unit after the value: "pts", "M". */
    unit?: string;
    delta?: KpiDelta;
    /** A muted line under the value when there is no delta: "Fit-out and site exits". */
    note?: string;
    /** About 6–12 points, oldest first. */
    trend?: readonly number[];
    /** Wraps the value in `Morph as="span"`, so a morph can carry it into the next slide's title. */
    morphId?: string;
    highlight?: boolean;
}
/** A row of stat tiles: label, value, a signed delta with an arrow, and a sparkline. */
export declare function KpiTiles({ items, columns, }: {
    items: readonly KpiItem[];
    /** Tiles per row. Default: all in one row. */ columns?: number;
}): import("react").JSX.Element;
