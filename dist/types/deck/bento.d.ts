import { type CSSProperties, type ReactElement, type ReactNode } from "react";
export interface BentoCellProps {
    /** Stable ID: the tour refers to it, and a `{ zoom: id }` transition can fly into it. */
    id: string;
    /** Columns and rows on the bento's grid. */
    col?: number;
    row?: number;
    tone?: "surface" | "accent" | "ink";
    /** Shown at overview scale. Keep it to a number, a label and one line. */
    children?: ReactNode;
    /**
     * Shown in place of `children` while the camera is on this cell. Write it small: the camera
     * scales the cell up, so dense detail becomes readable without leaving the slide.
     */
    detail?: ReactNode;
    className?: string;
}
/** One container in a `Bento`. Its layout box never changes, so the camera can measure it. */
export declare function BentoCell(_: BentoCellProps): ReactElement | null;
export interface BentoProps {
    /** Grid columns and rows. Cells place themselves in order with `col` × `row` spans. */
    columns?: number;
    rows?: number;
    /**
     * Cell IDs to visit, one per press of Next. After the last stop the camera pulls back to the
     * whole grid, so going back into the slide lands on the overview.
     */
    tour?: string[];
    /** The largest the camera may scale a cell. */
    maxScale?: number;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}
/**
 * Where the camera rests for a focused cell: centred in the bento's own box (so the slide's
 * heading and footer stay put) and as large as fits with a small margin.
 */
export declare function bentoCamera(cell: {
    x: number;
    y: number;
    w: number;
    h: number;
}, view: {
    w: number;
    h: number;
}, maxScale?: number, fill?: number): {
    s: number;
    tx: number;
    ty: number;
};
type Camera = {
    s: number;
    tx: number;
    ty: number;
};
type Box = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/**
 * A block's opacity through a camera move, one value per `stepMs` of the move's clock: shown while
 * its words are wholly inside the bento's box, gone just before they would cross its edge and back
 * just after they are clear of it, so no words are ever cut off by the edge mid-pan. `holdUntil`
 * keeps it hidden until then (a face waits while the same cell's detail is still leaving).
 */
export declare function insideOpacity(words: Box, view: {
    w: number;
    h: number;
}, from: Camera, to: Camera, duration: number, ease: (t: number) => number, holdUntil?: number, ramp?: number, stepMs?: number): number[];
/** A face's opacity through a camera move as keyframes (see `insideOpacity`); null when it never changes. */
export declare function faceFrames(...args: Parameters<typeof insideOpacity>): Keyframe[] | null;
/** The tour stop for a build step: 0 is the overview, 1…n focus cells, n + 1 pulls back. */
export declare const bentoFocusAt: (step: number, tour: readonly string[]) => string | null;
/**
 * Apple-style bento: a grid of containers, and a camera that moves between them on Next. Each
 * focused cell swaps its summary for denser detail that is readable at the camera's scale.
 * Steps count as builds, so the deck's Next and Back drive the tour.
 */
export declare function Bento({ columns, rows, tour, maxScale, className, style, children }: BentoProps): import("react").JSX.Element;
export {};
