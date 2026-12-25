import type { DeckTransition } from "./types";
import { type Rect, type ZoomSample } from "../zoom-math";
/** Slides are authored on one fixed canvas and scaled to fit, so sizes in slides are canvas pixels. */
export declare const CANVAS_WIDTH = 1920;
export declare const CANVAS_HEIGHT = 1080;
/** The deck's one clock. Every transition and build reads these, so a deck moves consistently. */
export declare const deckMotion: {
    readonly quick: 160;
    readonly base: 320;
    readonly slow: 560;
    readonly morph: 760;
    readonly zoom: 1150;
    /** A bento camera move, cell to cell or back to the whole grid. */
    readonly pan: 860;
    /** A number counting up to its value (CountUp). */
    readonly count: 1200;
    readonly stagger: 45;
    /** When an advance's incoming blocks start: while the outgoing slide is still leaving (it is gone at `quick`), so no frame is blank. */
    readonly handoff: 90;
    readonly settle: "cubic-bezier(0.2, 0.7, 0.2, 1)";
    readonly exit: "cubic-bezier(0.4, 0, 1, 1)";
    readonly travel: "cubic-bezier(0.55, 0, 0.15, 1)";
    readonly travelCurve: readonly [0.55, 0, 0.15, 1];
    /** The zoom camera's progress (in log scale): moving by 10% of the clock, landing softly. */
    readonly camera: "cubic-bezier(0.3, 0.05, 0.25, 1)";
};
export type { Rect } from "../zoom-math";
export type TransitionKind = "advance" | "morph" | "fade" | "none" | "zoom" | "push" | "flip" | "cube" | "shutter" | "blinds" | "rise";
/** The whole-slide moves: the slide itself travels, turns or opens, rather than its blocks. */
export declare const SLIDE_MOVES: readonly ["push", "flip", "cube", "shutter", "blinds", "rise"];
export type SlideMove = (typeof SLIDE_MOVES)[number];
/** Slats in a `blinds` reveal. */
export declare const BLIND_SLATS = 8;
/**
 * The clip path of a `blinds` reveal at progress `t` (0 closed, 1 open): `slats` vertical strips,
 * each opening from its left edge, the next starting a little after the last, drawn as one polygon
 * with the same number of points at every `t` so the browser can interpolate between samples.
 */
export declare function blindsClip(t: number, slats?: number, spread?: number): string;
export interface ResolvedTransition {
    kind: TransitionKind;
    zoom?: string;
}
/**
 * The transition between two positions. Adjacent moves use the later slide's transition, so going
 * back reverses the way you came in. Jumps (overview, Home/End) crossfade.
 */
export declare function resolveTransition(from: number, to: number, transitionOf: (index: number) => DeckTransition | undefined, fallback?: DeckTransition): ResolvedTransition;
/**
 * The deck's zoom is the shared fixed-point zoom (`zoomFrame` in the root entry) on the 1920×1080
 * canvas. Named apart from the root's, whose third argument is a width, not a sample count.
 */
export declare const slideZoomFrame: (target: Rect, width?: number, height?: number) => import("../zoom-math").ZoomFrame | null;
/**
 * The window a zoom opens the incoming slide in: the largest 16:9 box that fits inside the target
 * with a small margin, centred in it. The camera flies into this window, so the incoming slide is
 * drawn whole inside the target from the first frame (never cropped to the target's own shape) and
 * the target's box stays round it as a frame.
 */
export declare function slideZoomWindow(target: Rect, width?: number, height?: number, margin?: number): Rect;
/**
 * Sampled keyframes for a zoom on the slide canvas. `forward` flies in; backwards plays the same
 * path out. The camera flies into the target's 16:9 window (`slideZoomWindow`): the outer slide
 * scales by Z^p about one fixed point and the inner slide by Z^(p-1) about the same point, so the
 * inner slide sits in the window, whole, for the whole flight and fills the canvas as it lands.
 * Scale is even in log space and p follows `deckMotion.camera`, so the camera is visibly moving
 * by 10% of the clock. The inner slide keeps the target's corner radius until the last stretch,
 * and appears in the first moments of the flight, as the target's own words leave.
 */
export declare function slideZoomSamples(target: Rect, forward: boolean, samples?: number, width?: number, height?: number, 
/** The target's corner radius, canvas pixels. */
radius?: number): ZoomSample[] | null;
/**
 * FLIP: the transform that puts an element laid out at `to` where it was at `from`.
 * `scale` converts screen pixels back to canvas pixels. Similar shapes scale uniformly so text
 * keeps its proportions; differently shaped boxes stretch.
 */
export declare function flipFrom(from: Rect, to: Rect, scale: number, fit?: "auto" | "uniform" | "stretch", 
/** For text: the font-size ratio. Text may rewrap between slides, so its box shape is no guide. */
textScale?: number): {
    transform: string;
};
/** Top-level blocks of a slide, in reading order: what `advance` staggers in. */
export declare function blocksOf(layer: HTMLElement): HTMLElement[];
/**
 * Split a slide for a morph: matched elements travel; every other block that contains no matched
 * element fades as one piece. `containers` are the elements walked into to reach a matched one
 * (a tile, a panel, a title around a number): they can't fade without taking the traveller with
 * them, so a transition fades their paint instead.
 */
export declare function partitionForMorph(root: Element, keys: Set<string>): {
    matched: Map<string, HTMLElement>;
    rest: HTMLElement[];
    containers: HTMLElement[];
};
export interface RunOptions {
    transition: ResolvedTransition;
    from: HTMLElement;
    to: HTMLElement;
    direction: 1 | -1;
    /** Screen pixels per canvas pixel. */
    scale: number;
    reducedMotion: boolean;
}
/** Start a transition between two mounted layers. Returns the animations so a caller can cancel them. */
export declare function runTransition(opts: RunOptions): Animation[];
