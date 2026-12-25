import { type ReactElement, type ReactNode } from "react";
import type { FigureProps } from "../Figure";
import type { SignatureSite } from "../FigureSignature";
import type { LegendItem } from "../Legend";
import { type DiagramMode, type DiagramThemeInput } from "../diagram-theme";
export type StaticTheme = "light" | "dark";
/** Every colour the theme exposes, as literals. Keys mirror `--uipack-*`. */
export interface Palette {
    fg: string;
    muted: string;
    bg: string;
    surface: string;
    "surface-raised": string;
    grid: string;
    border: string;
    /** Accent as a line or a mark. */
    accent: string;
    /** Accent as text (Node, Label, Badge, Outcome words). Default the accent. */
    "accent-ink": string;
    "token-request": string;
    "token-response": string;
    "token-change": string;
    "token-error": string;
    mono: string;
    sans: string;
}
export interface StaticFigure {
    /** The wide drawing. */
    children: ReactNode;
    viewBox: string;
    legend?: LegendItem[];
    number?: string;
    eyebrow?: string;
    title?: string;
    caption?: string;
    alt?: string;
    background?: "dots" | "plain" | "ruled";
}
/** The older palette form: a named base and the literals to spread over it. */
export type LegacyPalette = Partial<Palette> & {
    base?: StaticTheme;
};
export interface StaticOptions {
    /**
     * A diagram theme (`defineDiagramTheme`, `blueprint`) drawn in `mode`; or the older forms: a named
     * palette ("light" | "dark"), or literals to spread over one.
     */
    theme?: StaticTheme | LegacyPalette | DiagramThemeInput;
    /** Which half of a diagram theme to draw. Default "light". The older forms carry their own mode. */
    mode?: DiagramMode;
    /** Keep the SMIL packets (they run inside <img>). False renders every packet once at its `at`. */
    motion?: boolean;
    /** Draw the header (eyebrow, title, caption, legend) and the border in SVG. False gives the bare drawing. */
    frame?: boolean;
    /** Output width attribute; height follows the viewBox. Default the viewBox width. */
    width?: number;
    /** Smallest text size in CSS px at the width the file is shown at (default 1088 wide). Default 11. */
    minFont?: number;
    /** Paint the canvas background (and the dotted grid). False leaves it transparent so the page shows through. */
    background?: boolean;
    /**
     * Sign the drawing with a small mark and a site's address, at the right of a strip added under it.
     * At the width the file is shown at, the strip is 40 CSS px tall, or 28 with neither `frame` nor
     * `background`. A link where a page inlines the file. Default none. The object `FigureSignature` takes.
     */
    signature?: SignatureSite;
}
/**
 * Render a Figure element (what a preset returns) or a bare {children, viewBox}
 * to an SVG string. The result needs no CSS, no JavaScript and no fonts from
 * the page; drop it in an <img>, a README or a slide.
 */
export declare function renderStatic(input: ReactElement<FigureProps> | StaticFigure, opts?: StaticOptions): string;
