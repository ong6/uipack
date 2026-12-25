import type { Ref } from "react";
import type { DeckSlide } from "../types";
export interface ControlsProps {
    slides: DeckSlide[];
    index: number;
    atStart: boolean;
    atEnd: boolean;
    mode: "audience" | "presenter";
    /** Whether to offer the full-screen button. */
    canFullscreen: boolean;
    fullscreen: boolean;
    overviewButtonRef: Ref<HTMLButtonElement>;
    onPrev: () => void;
    onNext: () => void;
    onRead: () => void;
    /** Print every slide, one per 16:9 page; the browser's dialog also saves a PDF. */
    onPrint: () => void;
    onOverview: () => void;
    onPresenter: () => void;
    onFullscreen: () => void;
}
/** The bar under the stage: previous and next, the progress rail, the counter and the tools. */
export declare function Controls({ slides, index, atStart, atEnd, mode, canFullscreen, fullscreen, overviewButtonRef, onPrev, onNext, onRead, onPrint, onOverview, onPresenter, onFullscreen, }: ControlsProps): import("react").JSX.Element;
