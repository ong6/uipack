export type FrameListener = (now: number, dt: number) => void;
/** Calls `listener` every frame until the returned function is called. The loop stops when nobody listens. */
export declare function onFrame(listener: FrameListener): () => void;
/** The timings in docs/system/style.md, in ms, for motion drawn by script. CSS reads --ui-dur-*. */
export declare const playTiming: {
    readonly quick: 160;
    readonly base: 320;
    readonly slow: 560;
    readonly morph: 760;
    readonly count: 1200;
    readonly entrance: 600;
    /** The finished picture clears this fast before a figure plays from the start. */
    readonly rewind: 420;
};
export declare const clamp01: (n: number) => number;
export declare const mix: (from: number, to: number, t: number) => number;
/** Fast at first, landing softly: counters and anything that arrives. */
export declare const easeOutQuint: (t: number) => number;
/** Slow at both ends: anything that crosses the picture. */
export declare const easeInOut: (t: number) => number;
/** The part of a story from `from` to `to` (shares of the whole), as its own 0 to 1. */
export declare const beat: (p: number, from: number, to: number) => number;
/** The CSS curves, for the Web Animations API, which cannot read a custom property. */
export declare const SETTLE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
export declare const TRAVEL = "cubic-bezier(0.55, 0, 0.15, 1)";
