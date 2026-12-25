export type Point = [number, number];
export type Side = "top" | "right" | "bottom" | "left";
export interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
}
/** A point on a box edge. `t` slides along the edge, 0..1, default centre. */
export declare function anchor(box: Box, side: Side, t?: number): Point;
/**
 * Orthogonal route between two points. `via` picks the elbow: "h" goes
 * horizontal first, "v" vertical first, a number is an absolute x (for "h")
 * or y (for "v") where the turn happens. Straight lines get no elbow.
 */
export declare function route(from: Point, to: Point, via?: "h" | "v" | number, axis?: "h" | "v"): Point[];
/** SVG path data through the points with rounded corners of `radius`. */
export declare function pathFromPoints(points: Point[], radius?: number): string;
/** Total length of a polyline and the point `t` (0..1) of the way along it. */
export declare function pointAlong(points: Point[], t: number): Point;
/** Length of a polyline in user units. */
export declare function polylineLength(points: Point[]): number;
/**
 * Shorten a polyline by `start` units at its first point and `end` units at
 * its last, walking along the segments. Used so an arrowhead stops short of a
 * node border and a packet stops short of the arrowhead. Never inverts: if the
 * trims meet, the polyline collapses to its midpoint.
 */
export declare function trim(points: Point[], start?: number, end?: number): Point[];
/**
 * The figure grid, in viewBox units: the spacing every hand-drawn figure and preset sits on, and
 * the switch to its authored narrow drawing: below the wide drawing's own width, at most
 * `narrowSwitchMax`, measured on the figure (Figure's narrowBelow), and below a `narrowBelow` window
 * before it is measured (theme.css). The layout docs state these through `npm run docs:sync`.
 */
export declare const FIGURE_GRID: {
    readonly step: 8;
    readonly margin: 40;
    readonly flowGap: 40;
    readonly minFlowGap: 32;
    readonly groupGap: 64;
    readonly groupPadding: 24;
    readonly nodeHeight: 56;
    readonly nodeHeightWithSub: 72;
    readonly narrowBelow: 720;
    readonly narrowSwitchMax: 1120;
};
/** Snap a value to the 8px grid. */
export declare const grid: (v: number, step?: number) => number;
