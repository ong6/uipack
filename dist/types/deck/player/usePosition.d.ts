import { type RefObject } from "react";
import type { DeckSlide } from "../types";
export interface DeckView {
    index: number;
    step: number;
    /** The slide being left while a transition runs. */
    from: {
        index: number;
        step: number;
    } | null;
    /** Bumped by every slide change, so a transition knows when a newer one replaced it. */
    seq: number;
}
/** The slide to open on: an index or a slide ID, clamped to the deck. */
export declare function startIndexOf(slides: readonly DeckSlide[], slide: string | number | undefined): number;
export interface DeckPositionOptions {
    slides: DeckSlide[];
    initial?: {
        slide?: string | number;
        step?: number;
    };
    /** The current slide's layer, whose builds are counted after each slide change. */
    toRef: RefObject<HTMLDivElement | null>;
    /** Stops a running transition and leaves the layers at rest. */
    settle: () => void;
}
export declare function useDeckPosition({ slides, initial, toRef, settle }: DeckPositionOptions): {
    view: DeckView;
    viewRef: RefObject<DeckView>;
    commit: (next: DeckView) => void;
    go: (index: number, step?: number) => void;
    next: () => void;
    prev: () => void;
    maxStep: number;
};
