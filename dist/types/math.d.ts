/** `value` held within [low, high] (0..1 by default). */
export declare const clamp: (value: number, low?: number, high?: number) => number;
/** Where `value` falls between `start` and `end`, as 0..1, clamped: 0 before start, 1 after end. */
export declare const progress: (value: number, start: number, end: number) => number;
/** The point `t` of the way from `a` to `b` (not clamped). */
export declare const lerp: (a: number, b: number, t: number) => number;
/** Hermite step from 0 at `edge0` to 1 at `edge1`: zero slope at both ends. */
export declare const smoothstep: (edge0: number, edge1: number, x: number) => number;
/** Perlin's smootherstep over 0..1: zero slope and zero curvature at both ends, so a move settles. */
export declare const smootherstep: (t: number) => number;
/** Cubic ease-out over 0..1: fast start, soft landing. */
export declare const easeOutCubic: (t: number) => number;
/** Cubic ease-in-out over 0..1. */
export declare const easeInOutCubic: (t: number) => number;
/** Exponential ease-out over 0..1, exact at both ends: fast start, long soft landing. */
export declare function easeOutExpo(t: number): number;
/** The rectangle `t` of the way from `a` to `b`, each edge interpolated (not clamped). */
export declare const lerpRect: <R extends {
    x: number;
    y: number;
    w: number;
    h: number;
}>(a: R, b: R, t: number) => {
    x: number;
    y: number;
    w: number;
    h: number;
};
/**
 * A CSS cubic-bezier(x1, y1, x2, y2) as a function of time, for sampled keyframes that need the
 * eased value: Newton's method finds the curve parameter for `time`, then the curve's y there.
 */
export declare function cubicBezier(x1: number, y1: number, x2: number, y2: number): (time: number) => number;
