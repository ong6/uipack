import { type CSSProperties, type ElementType, type ReactNode } from "react";
export interface DeckSlideState {
    step: number;
    active: boolean;
    thumbnail: boolean;
    index: number;
    count: number;
    /** The viewer prefers reduced motion, or the deck was given `motion="none"`. */
    reducedMotion?: boolean;
}
export declare const DeckSlideContext: import("react").Context<DeckSlideState>;
export declare const useDeckSlide: () => DeckSlideState;
/** The deck's backdrop (DeckPlayer `backdrop`), painted inside every slide's background. */
export declare const DeckBackdropContext: import("react").Context<ReactNode>;
export declare const useDeckBackdrop: () => ReactNode;
/**
 * Marks an element that is "the same thing" across slides. A `morph` transition moves it from its
 * place on the previous slide to its place here; a `zoom` transition flies into it.
 */
export declare function Morph({ id, as: Tag, fit, className, style, children, }: {
    id: string;
    as?: ElementType;
    /** `auto` scales similar shapes uniformly (text stays undistorted) and stretches the rest. */
    fit?: "auto" | "uniform" | "stretch";
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}): import("react").JSX.Element;
/** Reveals its children at build `step` (1-based). Next reveals builds before it changes slide. */
export declare function Build({ step, as: Tag, className, style, children, }: {
    step: number;
    as?: ElementType;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}): import("react").JSX.Element;
/**
 * The standard slide frame: canvas padding, an optional eyebrow (off by default) and a footer with the page.
 * Children are the slide's blocks; `advance` staggers them in reading order.
 */
export declare function Slide({ eyebrow, footer, layout, className, children, }: {
    eyebrow?: ReactNode;
    footer?: ReactNode;
    /**
     * `stack` flows top to bottom; `center` centres a statement; `split` is two columns. The
     * archetypes (`PointsSlide`, `SectionSlide`, `QuoteSlide`, `FactSlide`, `EndSlide`) set `points`,
     * `section`, `quote`, `fact` and `end`: a stack whose body region they fill their own way.
     */
    layout?: "stack" | "center" | "split" | "points" | "section" | "quote" | "fact" | "end";
    className?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
