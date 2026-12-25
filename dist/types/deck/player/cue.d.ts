import { type RefObject } from "react";
import type { DeckSlide } from "../types";
/**
 * What the next press does, for the speaker: the next build (its first words), the next tour stop
 * (the cell's detail title or label), the pull-back after a tour, or the next slide.
 */
export declare function nextCue(layer: HTMLElement | null, step: number, maxStep: number, upcoming: DeckSlide | undefined): string;
/** The camera stop a build step shows on a slide with a tour (a bento), by its cell ID; null elsewhere. */
export declare function stopAt(layer: HTMLElement | null, step: number): string | null;
/**
 * The cue and the camera stop on screen, read from the current slide's layer after each move; only
 * the speaker view needs them.
 */
export declare function useNextCue(enabled: boolean, toRef: RefObject<HTMLElement | null>, index: number, step: number, maxStep: number, slides: DeckSlide[]): {
    cue: string;
    stop: string | null;
};
