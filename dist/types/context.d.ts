export interface FigureMotion {
    /** False after Pause, or always false under prefers-reduced-motion. */
    playing: boolean;
    /** True when the viewer asked for reduced motion; packets render static. */
    reduced: boolean;
    /** Increments on Replay so animated children can restart. */
    cycle: number;
    /** Emit SMIL on the server render (static export); the client waits for mount. */
    prerender?: boolean;
    toggle: () => void;
    replay: () => void;
}
export declare const FigureMotionContext: import("react").Context<FigureMotion>;
/** Motion state of the enclosing Figure. Outside a Figure it plays forever. */
export declare function useFigureMotion(): FigureMotion;
/**
 * How much tool chrome a Figure shows. "full" (the default, for articles and docs): Open canvas
 * and every legend. "quiet" (marketing pages): no Open canvas, and a legend only when it tells two or
 * more kinds apart. A Figure's own `chrome` or `expandable` prop wins.
 */
export type FigureChrome = "full" | "quiet";
export declare const FigureChromeContext: import("react").Context<FigureChrome>;
/**
 * The width, in CSS px, that Figures inside lay out at, for a host that draws them scaled down with
 * a transform (a gallery card, a thumbnail). The text floor (`minFont`) then reads this width
 * instead of the scaled on-screen one, so labels keep their designed size. A Figure's own
 * `measuredWidth` wins. Unset (the default), each Figure measures itself.
 */
export declare const FigureLayoutWidthContext: import("react").Context<number | undefined>;
