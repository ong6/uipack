import type { PresentationTheme, SlideStarterData } from "./types";
export interface RenderSlideSvgOptions {
    /** The theme "resolved" colours are written in (default light); "css" paint follows the page instead. */
    theme?: PresentationTheme;
    width?: number;
    /**
     * "resolved" (default) writes Technical's literal colours and faces, for a standalone file. "css"
     * paints with the style roles (var(--ui-ink)…) in style attributes, so the SVG inlined in a page
     * follows the page's style and theme (SlideStarter does this).
     */
    paint?: "resolved" | "css";
}
export declare function escapeSvgText(value: string): string;
export declare function renderSlideSvg(slide: SlideStarterData, options?: RenderSlideSvgOptions): string;
/**
 * renderSlideSvg with a text floor in slide units (internal; SlideStarter passes the floor for the
 * width it is shown at). Every text is drawn at least `floor` units tall. Where the larger text no
 * longer fits the 1200-unit layout, the layout makes room: System's steps widen, their detail wraps
 * and the boxes grow; Explanation's box narrows so the right column fits, and its detail wraps.
 * Only a floor adapts the layout: at floor 0 the drawing is renderSlideSvg's as it always was, and
 * at a floor below every default size it is the same drawing.
 */
export declare function renderSlideSvgWithFloor(slide: SlideStarterData, options: RenderSlideSvgOptions, floor: number): string;
