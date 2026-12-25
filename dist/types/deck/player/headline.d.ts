import { type RefObject } from "react";
import type { DeckSlide } from "../types";
/** The slide's `headline` and its on-slide heading (its first h1 or h2), when the two differ. */
export declare function headlineDrift(slide: DeckSlide, layer: Element): {
    headline: string;
    heading: string;
} | null;
/**
 * In development, warns once per slide when its on-slide heading differs from its `headline`
 * (read from the shown slide's layer after it renders). Silent in production builds.
 */
export declare function useHeadlineCheck(layerRef: RefObject<HTMLElement | null>, slide: DeckSlide): void;
