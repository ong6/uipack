import { type MouseEvent } from "react";
import type { DocsTocItem } from "./DocsLayout";
/**
 * The location markers of the docs shell: a paper plane or the uipack square mark that travels to
 * where the reader is, on "On this page" (to the heading being read) and in the sidebar (to the
 * current page, from the page the reader came from). The plane flies a dotted path; the mark hops
 * like a game piece. Geometry and playback live here; DocsLayout places them. Reduced motion:
 * every move is a jump.
 */
export type DocsMarkerShape = "plane" | "mark";
/** A cell of the square mark in reading order: top left, top right, bottom left, bottom right. */
export type DocsMarkerCell = 0 | 1 | 2 | 3;
/**
 * The marker's drawing, centred on 0,0; the plane points along +x. Colour: currentColor. The mark
 * is three outlined squares and a dot on the `live` cell (default the bottom right); each cell
 * carries `data-cell` and the dot `data-live`.
 */
export declare function MarkerGlyph({ shape, live }: {
    shape: DocsMarkerShape;
    live?: DocsMarkerCell;
}): import("react").JSX.Element;
export interface Point {
    x: number;
    y: number;
}
/** A polyline with its arc lengths, sampled by distance along it. */
export declare function polyline(points: Point[]): {
    points: Point[];
    cum: number[];
    total: number;
    at: (l: number) => {
        x: number;
        y: number;
        i: number;
        angle: number;
    };
    slice: (from: number, to: number) => string;
};
export declare const prefersReducedMotion: () => boolean;
/**
 * Whether the reader can see the document: false while the browser prerenders it (a page loaded
 * ahead of a click, by a speculation rule), true from the moment it is activated, and always true
 * elsewhere. What a reader should watch from its start (a trip from the page they left) and what
 * reads the visit's sessionStorage (a prerendered page gets the visit's own only when it is
 * activated) waits for it.
 */
export declare const useActivated: () => boolean;
/**
 * How many hops the mark takes over `length` px in `duration` ms: one per 36px (a neighbouring
 * link is one hop), no hop shorter than 100ms, nine at most. Short hops keep the mark close to the
 * trail it leaves.
 */
export declare const hopCount: (length: number, duration: number) => number;
/**
 * How long the mark takes over `length` px, in ms: 300ms and 2ms a pixel, 900ms at most. The trip
 * is decoration on a page that is already there, so it is over within a second.
 */
export declare const hopDuration: (length: number, most?: number) => number;
/** The most a hop's arc leaves the line, in px: to the right, and to the left, where there is less room. */
export declare const HOP_LIFT = 7;
export declare const HOP_LIFT_LEFT = 4.2;
/**
 * How one hop is taken: a plain arc, a full turn in the air, a lean into the jump, two quick skips
 * or a pop (it swells at the top of its arc). Every kind leaves the line a little.
 */
export type HopKind = "hop" | "flip" | "lean" | "skip" | "pop";
export interface HopStep {
    kind: HopKind;
    /** Which side of the line the arc is on: 1 right, -1 left (the left has less room, so less lift). */
    side: 1 | -1;
    /** The arc's height as a share of the usual one. */
    height: number;
}
/** A trip's hops, picked from `seed`: never the same kind twice running, about one in three to the left. */
export declare function hopPlan(seed: number, hops: number): HopStep[];
/**
 * The mark's pose at `t` (0 to 1) of a trip of `hops` equal hops over `length` px: how far along
 * (0 to 1), how far off the line it has lifted (px, negative to the left), its turn (degrees), its
 * squash, and which hop it is on. In the air it eases off and onto the line on an arc 4 to 7px
 * high; on landing it squashes a little and recovers. `plan` (hopPlan) varies each hop.
 */
export declare function hopPose(t: number, hops: number, length: number, plan?: readonly HopStep[]): {
    hop: number;
    along: number;
    lift: number;
    deg: number;
    sx: number;
    sy: number;
};
/**
 * How the mark changes its dot's cell and colour on a trip between sections: "none" (as its last
 * hop lifts), or "portal": it stops before the last hop, a ring opens, the mark turns into it and
 * comes back out changed.
 */
export type DocsMarkerMorph = "none" | "portal";
/** How long the portal takes, in ms. */
export declare const MORPH_MS = 560;
/**
 * The mark's pose at `m` (0 to 1) of its change in the portal: its scale about its centre, its
 * turn, how far the ring is open (0 to 1) and whether it has changed yet (half-way, while it is
 * out of sight).
 */
export declare function morphPose(m: number): {
    scale: number;
    deg: number;
    ring: number;
    swapped: boolean;
};
/**
 * The marker's transform: the plane turned along its path; the mark turned, and squashed onto its
 * bottom edge (a landing) or scaled about its centre (`centred`, a change between sections).
 */
export declare function markerTransform(x: number, y: number, deg: number, sx?: number, sy?: number, centred?: boolean): string;
/**
 * "On this page" with a dotted path: one dot column for h2s, a step right for h3s, the done part
 * of the path in the accent, and the marker travelling to the current heading as the reader
 * scrolls or picks a heading: the plane glides, the mark hops (from wherever it is to the latest
 * heading, never a queue of hops). The list is ordinary links; the drawing is decorative.
 */
export declare function ContentsRail({ items, current, shape, live, onPick, }: {
    items: DocsTocItem[];
    current: string | null;
    shape: DocsMarkerShape;
    live?: DocsMarkerCell;
    onPick: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
}): import("react").JSX.Element;
/** What the sidebar's marker remembers between page loads (sessionStorage, under the host's key). */
export interface NavMemory {
    href: string;
    open: string[];
    scroll: number;
    /** The mark's live cell and its dot's colour on the page being left: the next page's mark sets off as that. */
    live?: DocsMarkerCell;
    dot?: string;
}
export declare function readNavMemory(key: string | undefined): NavMemory | null;
export declare function writeNavMemory(key: string | undefined, memory: NavMemory): void;
/** The sidebar dock columns: beside a page's link, and on the tree line of its sub-pages (docs.css matches them). */
export declare const NAV_DOCK_X = 16;
export declare const NAV_SUB_DOCK_X = 46;
/** The route between two docks: across to the page column, along it, and out to a sub-page's tree line. */
export declare function navRoute(from: Point, to: Point): Point[];
/** How far inside its scroll box's edge a clipped trip starts, in px: the whole marker shows, with a little air. */
export declare const NAV_TRIP_INSET = 16;
/**
 * The part of `route` a reader can see: when the route starts above `top` or below `bottom` (the
 * sidebar's visible box, in the route's own coordinates) it is cut where it enters the box, so the
 * marker arrives from the box's edge on its first frame and the trip's length is the distance
 * seen. A route that starts in the box, or never enters it, is returned as it is.
 */
export declare function visibleRoute(route: Point[], top: number, bottom: number): Point[];
/** How long a sidebar trip along `route` takes, in ms: the plane's flight, or the mark's hops and its change between sections. */
export declare const navTripDuration: (route: Point[], shape?: DocsMarkerShape, morph?: DocsMarkerMorph) => number;
/** When, in ms into a mark's trip along `route`, it changes in its portal (half-way through the stop before its last hop). */
export declare function navTripChange(route: Point[]): number;
/** What a sidebar trip draws each frame: the marker's pose, its trail, and the portal's ring (0 to 1 open). */
export type NavDraw = (x: number, y: number, deg: number, trail: string, sx?: number, sy?: number, centred?: boolean, ring?: number) => void;
/**
 * Plays one sidebar trip. The plane flies the route, a short dotted trail behind it, then turns to
 * face the link it docks beside. The mark hops it (`hopCount` small hops, each its own way:
 * `hopPlan`), the same trail on the route beneath it. `onLastHop` fires when the mark should change
 * to the new page's: as its final hop leaves the ground, or, with a `morph`, halfway through a stop
 * it makes before that hop. `onFrame(y)` fires as it passes each y. Returns a cancel function.
 */
export declare function flyNavMarker(route: Point[], shape: DocsMarkerShape, draw: NavDraw, onDone: () => void, onFrame?: (y: number) => void, onLastHop?: () => void, morph?: DocsMarkerMorph): () => void;
/** Whether the marker setting is one of the two shapes. */
export declare const isMarkerShape: (value: unknown) => value is DocsMarkerShape;
