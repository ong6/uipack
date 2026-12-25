import type { DeckSlide, DeckTheme } from "../types";
/**
 * Screen pixels per canvas pixel for a 16:9 box. `ref` is a callback ref, so a box that unmounts
 * and mounts again (the stage after the read view) is measured and observed afresh; `el` holds
 * the current element for code that needs it.
 */
export declare function useCanvasScale(): {
    ref: (next: HTMLDivElement | null) => void;
    el: import("react").RefObject<HTMLDivElement | null>;
    scale: number;
};
interface LayerProps {
    slide: DeckSlide;
    index: number;
    count: number;
    step: number;
    active: boolean;
    thumbnail?: boolean;
    theme?: DeckTheme;
    reducedMotion: boolean;
}
export declare const Layer: import("react").ForwardRefExoticComponent<LayerProps & import("react").RefAttributes<HTMLDivElement>>;
/** A still, scaled copy of one slide, fully built. Used by the overview and the speaker view. */
export declare function SlideThumbnail({ slide, index, count, theme, step, }: {
    slide: DeckSlide;
    index: number;
    count: number;
    theme?: DeckTheme;
    /** The build step to show. Fully built by default; a detail stop for the read view's extra stills. */
    step?: number;
}): import("react").JSX.Element;
export {};
