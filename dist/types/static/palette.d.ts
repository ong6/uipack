import { type DiagramMode, type DiagramThemeInput } from "../diagram-theme";
import type { Palette, StaticOptions } from "./index";
/** Technical's light and dark values (src/styles/technical-values.ts, the mirror of technical.css). */
export declare const LIGHT: Palette;
export declare const DARK: Palette;
/** A diagram theme's half as a palette. Faces that are not literal stacks (a `var()`) fall back to Technical's. */
export declare function themePalette(theme: DiagramThemeInput, mode?: DiagramMode): Palette;
/**
 * A palette plus the chip washes (`Chip`'s fill-opacity). Light leaves them unset, so the chip's own
 * fallbacks (0.55, soft 0.2) apply; dark sets 28% and 12%, which keep a chip's pale label at 4.5:1.
 * They are the percentages theme.css washes a live chip with (`data-wash`).
 */
export type StaticPalette = Palette & {
    "chip-tint"?: string;
    "chip-soft"?: string;
};
export declare function resolvePalette(theme: StaticOptions["theme"], mode?: DiagramMode): StaticPalette;
/**
 * Replace every `var(--uipack-x, fallback)` with the palette literal. A name the palette lacks takes
 * its declared fallback, as the browser does when the property is unset; with no fallback (or one
 * that still reads the page) it falls back to currentColor.
 */
export declare function inlineVars(markup: string, p: Palette): string;
