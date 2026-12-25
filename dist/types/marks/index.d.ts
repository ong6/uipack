export declare const marks: {
    uipack: import("react").JSX.Element;
    groundplane: import("react").JSX.Element;
    jobforge: import("react").JSX.Element;
    skillsmith: import("react").JSX.Element;
    deckforge: import("react").JSX.Element;
    proofpack: import("react").JSX.Element;
    fieldpack: import("react").JSX.Element;
    skillpack: import("react").JSX.Element;
};
export type MarkName = keyof typeof marks;
/** The four cells of the uipack mark in reading order: top-left, top-right, bottom-left, bottom-right. */
export type MarkCell = 0 | 1 | 2 | 3;
/**
 * The uipack mark with its dot on the cell asked for: three outlined squares and one filled dot,
 * the dot at `live` in `liveColor` (default the ink). Every cell carries `data-cell`, and the dot
 * `data-live`, so a host can move the dot with CSS (each of `rx`, `fill`, `stroke` and
 * `fill-opacity` is a presentation attribute a rule or an animation overrides). `SiteMark` in
 * uipack/ui draws the same cells.
 */
export declare function markCells(live: MarkCell, liveColor?: string): import("react").JSX.Element[];
/**
 * The uipack wordmark: the mark plus the name in mono. `live` moves the mark's dot to another cell
 * (0 to 3 in reading order; the dot's own cell is 3) and `liveColor` colours it; the name stays in
 * the ink. Without `live` it draws the one mark, as it always has.
 */
export declare function Wordmark({ size, live, liveColor }: {
    size?: number;
    live?: MarkCell;
    liveColor?: string;
}): import("react").JSX.Element;
