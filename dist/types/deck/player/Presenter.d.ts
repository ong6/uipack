import { type ReactNode } from "react";
import type { DeckSlide, DeckTheme } from "../types";
/**
 * Where each slide should start and end, in seconds, against a budget: each slide's share is its
 * talk track's length, scaled so the deck fills `budget` (unscaled when there is no budget).
 * Appendix slides take no time.
 */
export declare function slidePlan(slides: DeckSlide[], budget?: number): {
    start: number;
    end: number;
}[];
/**
 * The speaker view: the live stage with the next press, the next slide and a paced clock under it,
 * and the talk track in a column of its own beside them (at a camera stop, the stop's part of it).
 */
export declare function Presenter({ slides, index, theme, stage, cue, stop, minutes, }: {
    slides: DeckSlide[];
    index: number;
    theme?: DeckTheme;
    stage: ReactNode;
    /** What the next press does: a build, a tour stop or the next slide. */
    cue?: string;
    /** The camera stop on screen (a bento tour's cell ID), whose notes (`notes.stops`) lead the track. */
    stop?: string | null;
    /** The speaking budget; defaults to the talk tracks' own length. */
    minutes?: number;
}): import("react").JSX.Element;
