import { type ReactNode } from "react";
import { type FigureChrome } from "./context";
import { type LegendItem } from "./Legend";
import type { UiStyleId } from "./style";
export interface FigureProps {
    /** Allow opening a zoomable canvas. Default: true, except under quiet chrome. */
    expandable?: boolean;
    /**
     * Tool chrome. "full": Open canvas and the legend as given. "quiet": no Open canvas, and no
     * legend with fewer than two entries (a one-entry key explains nothing). Default "full".
     */
    chrome?: FigureChrome;
    /** "Figure 01" or "Fig. 3". Rendered mono, in the style's label case, before the eyebrow title. */
    number?: string;
    /** Short mono topic after the number: "What is Habitat?". */
    eyebrow?: string;
    title?: string;
    /** Heading element for the title, so the figure fits the page outline. Default 3. */
    headingLevel?: 2 | 3 | 4 | 5;
    caption?: string;
    legend?: LegendItem[];
    /** Show Replay and Pause. Hidden automatically under reduced motion. */
    controls?: boolean;
    /** SVG viewBox for the wide drawing. */
    viewBox: string;
    /** Wide drawing. */
    children: ReactNode;
    /**
     * Optional narrow drawing. It shows whenever the figure is too narrow to draw the wide one at
     * its own size (`narrowBelow`), measured on the figure itself, so a figure in a sidebar or a
     * tablet column switches as a phone does. Before it is measured (server HTML, no script) it
     * shows below a 720px window.
     */
    narrow?: ReactNode;
    narrowViewBox?: string;
    /**
     * Canvas width in CSS px below which the narrow drawing replaces the wide one. Default: the
     * wide viewBox width, capped at 1120 (the figure grid's width): drawn smaller than its own size,
     * the 11px text floor would enlarge a wide drawing's sub-labels past their boxes.
     */
    narrowBelow?: number;
    /** HTML under the canvas, inside the frame: an Explorable's slider, a figure's own control row. */
    footer?: ReactNode;
    /** Accessible description of what the figure shows. */
    alt: string;
    className?: string;
    /** Hold one mode, as any theme host does (it sets data-theme). Omitted, the figure follows the page around it. */
    theme?: "light" | "dark";
    /**
     * The style it is painted in (sets data-ui-style): a registered style id, "technical"
     * (the default) or "motion". Only tokens change; the drawing, its words and its layout stay put. Omitted, the
     * figure follows the nearest ancestor with data-ui-style.
     */
    uiStyle?: UiStyleId;
    /** Canvas background: the dotted grid (default), plain, or ruled lines. */
    background?: "dots" | "plain" | "ruled";
    /**
     * Smallest rendered text size in CSS px. Every text part (Node, Lane, Label,
     * Chip, Badge, Group) clamps its font to this once the drawing's scale is
     * known. Default 11. 0 turns the floor off.
     */
    minFont?: number;
    /**
     * Width in CSS px the figure renders at, when known (static export, tests).
     * Otherwise it is measured after mount; before that, 1088 is assumed.
     */
    measuredWidth?: number;
    /**
     * Hold the finished resting frame: no scroll-in entrance, no moving packets, no Pause or
     * Replay. Reduced motion does the same. The default already paints the finished drawing
     * first and layers motion on top; use this for thumbnails, print or a capture.
     */
    static?: boolean;
    id?: string;
}
/**
 * Place the selection note against its item, inside the canvas's scrolled
 * content: centred above the item (below when the canvas has no room above),
 * clamped to the visible part of the canvas.
 */
export declare function placeNote(canvas: HTMLElement, note: HTMLElement, anchor: Element): {
    left: number;
    top: number;
};
export declare const PauseGlyph: () => import("react").JSX.Element;
export declare const PlayGlyph: () => import("react").JSX.Element;
export declare const ReplayGlyph: () => import("react").JSX.Element;
export declare function Figure({ expandable: expandableProp, chrome: chromeProp, number, eyebrow, title, headingLevel, caption, legend, controls, viewBox, children, narrow, narrowViewBox, narrowBelow, footer, alt, className, theme, uiStyle, background, minFont, measuredWidth, static: still, id, }: FigureProps): import("react").JSX.Element;
