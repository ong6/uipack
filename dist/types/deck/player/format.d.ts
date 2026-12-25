import type { DeckNotes, DeckSlide } from "../types";
/** A rail dot's offset along the controls' progress line. */
export declare const railAt: (i: number, count: number) => string;
export declare const pad: (n: number) => string;
/** A slide's talk track, with a plain-string `notes` read as what to say. */
export declare const notesOf: (slide?: DeckSlide) => DeckNotes | undefined;
