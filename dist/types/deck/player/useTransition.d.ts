import type { RefObject } from "react";
import { useLayerFlight } from "../../flight";
import type { DeckSlide, DeckTransition } from "../types";
import type { DeckView } from "./usePosition";
export interface DeckTransitionOptions {
    view: DeckView;
    viewRef: {
        readonly current: DeckView;
    };
    commit: (next: DeckView) => void;
    fromRef: RefObject<HTMLDivElement | null>;
    toRef: RefObject<HTMLDivElement | null>;
    /** Screen pixels per canvas pixel; 0 until the stage is measured. */
    scale: number;
    slides: DeckSlide[];
    /** The deck's default transition. */
    transition: DeckTransition;
    reducedMotion: boolean;
    fly: ReturnType<typeof useLayerFlight>["fly"];
    settle: () => void;
}
export declare function useDeckTransition({ view, viewRef, commit, fromRef, toRef, scale, slides, transition, reducedMotion, fly, settle, }: DeckTransitionOptions): void;
