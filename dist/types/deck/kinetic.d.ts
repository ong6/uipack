import { type ElementType } from "react";
import { type PolyhedronSpec } from "./polyhedra";
export interface CountUpProps {
    /** The number to land on. */
    value: number;
    /** Where the count starts. Default 0. */
    from?: number;
    /** Text before and after the number: `prefix="$"`, `suffix="+"`, `suffix="K"`. */
    prefix?: string;
    suffix?: string;
    /** Formats each frame's number. Default: grouped (`286,884`) with the value's own decimals. */
    format?: (n: number) => string;
    /** Count when this build step is reached, rather than when the slide arrives. */
    step?: number;
    className?: string;
}
/**
 * A number that counts up to its value as its slide arrives (`deckMotion.count`, easing out). Its
 * width is held by the final value, so the line never reflows while it counts; screen readers,
 * thumbnails, print and reduced motion get the final value only.
 */
export declare function CountUp({ value, from, prefix, suffix, format, step, className }: CountUpProps): import("react").JSX.Element;
export interface LetterRevealProps {
    /** The words, as plain text. */
    children: string;
    /** The element to render. Default `span`, to sit inside a title or heading. */
    as?: ElementType;
    /** Reveal at this build step rather than when the slide arrives. */
    step?: number;
    className?: string;
}
/**
 * A line whose letters rise in from a blur, left to right, as its slide arrives: for a headline or
 * its second voice. Words never break mid-word; the stagger shrinks with length so the last letter
 * starts within 480 ms. Screen readers get the words once; the still states show them whole.
 */
export declare function LetterReveal({ children, as: Tag, step, className }: LetterRevealProps): import("react").JSX.Element;
export interface PolyhedraProps {
    /** How many solids, scattered in the canvas margins. Default 9. Ignored when `solids` is given. */
    count?: number;
    /** Seed for the scatter: the same seed draws the same field. */
    seed?: number;
    /** Place the solids yourself (canvas pixels on 1920×1080). Nothing keeps these clear of the words. */
    solids?: readonly PolyhedronSpec[];
}
/**
 * Wireframe solids drifting and turning slowly behind a deck's slides: the Motion style's ambient
 * effect (one per viewport, so a deck with it adds no other). Pass it as `DeckPlayer backdrop`: it
 * is drawn into every slide's background on one shared clock, so the field stays put as slides
 * change and travels with a slide that turns or slides. The field stays in the slide's margins, so
 * it never crosses a headline or a table. Faint ink lines, the far edges dashed, one
 * solid in the accent and one bolder with accent vertices. Still in thumbnails, print and reduced
 * motion; paused while off screen; 30 frames a second on touch screens.
 */
export declare function Polyhedra({ count, seed, solids }: PolyhedraProps): import("react").JSX.Element;
