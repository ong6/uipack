import type { ReactNode } from "react";
import type { SignatureSite } from "../FigureSignature";
import type { Palette } from "./index";
interface Setting {
    p: Palette;
    /** One CSS px, at the width the file is shown at, in user units. */
    unit: number;
    /** No frame and no painted ground: the mark sits on the file's own bottom edge. */
    bare: boolean;
    /** SVG children as a string. */
    markup: (children: ReactNode) => string;
    esc: (s: string) => string;
}
export interface StaticSignature {
    /** User units the strip adds under the drawing. */
    height: number;
    /** Its markup, for a strip whose top edge is at `y` and whose content ends near `right`. */
    draw: (y: number, right: number) => string;
}
/**
 * Sized from the drawing's width, so the text is 12px where the file is shown, whatever the viewBox.
 * The label is set to its estimated width, so it ends at the drawing's edge in whatever face the page has.
 */
export declare function staticSignature(site: SignatureSite, { p, unit, bare, markup, esc }: Setting): StaticSignature;
export {};
