import { type Flow } from "./hover";
export interface WallProps {
    /** Position across the wall's axis: x for a standing wall, y for a lying one. */
    at: number;
    /** Start and end along the wall's axis. */
    from: number;
    to: number;
    /** Centres along the axis where something passes; each opens a gap. */
    holes?: number[];
    /** "v" stands up (x = at), "h" lies across (y = at). Default "v". */
    axis?: "v" | "h";
    /** Slab thickness in user units. Default 16. */
    thickness?: number;
    /** Half the opening at each hole. Default 9. */
    gap?: number;
    /** Flow names for hover highlighting. */
    flow?: Flow;
}
/** The solid runs of a wall between its holes, as [start, end] pairs along the axis. */
export declare function wallSegments(from: number, to: number, holes?: readonly number[], gap?: number): [number, number][];
/**
 * A wall: solid slabs with a gap wherever an item passes. One layer of a
 * defence-in-depth figure, a filter, a boundary that lets some lines through.
 * Lines that stop at it end short of the slab; lines that pass go through a hole.
 */
export declare function Wall({ at, from, to, holes, axis, thickness: t, gap, flow }: WallProps): import("react").JSX.Element;
