import { type ReactNode } from "react";
import { type LintOptions } from "./storyline";
import type { DeckPosition, DeckSlide, DeckTheme, DeckTransition } from "./types";
import type { UiStyleId } from "../style";
export interface DeckPlayerProps {
    slides: DeckSlide[];
    /** Stable deck ID. Windows showing the same ID stay in step (audience and speaker view). */
    id: string;
    /** Accessible name of the deck. */
    title: string;
    /**
     * Light or dark for the whole deck, whatever the page is. Omitted, it follows the page. Printing
     * without one is always light.
     */
    theme?: DeckTheme;
    /**
     * The style the deck is painted in (sets data-ui-style): a registered style id, "technical"
     * (the default) or "motion". Only tokens change: every slide keeps its regions, words and reading order.
     * Omitted, the deck follows the nearest ancestor with data-ui-style.
     */
    uiStyle?: UiStyleId;
    /** Default transition for slides that do not set one. */
    transition?: DeckTransition;
    /**
     * An ambient backdrop drawn into every slide's background, such as `<Polyhedra />`: one per
     * deck, under every slide's words, still in thumbnails and with reduced motion.
     */
    backdrop?: ReactNode;
    motion?: "auto" | "none";
    /** `presenter` shows the current slide, the next slide, the talk track and a clock. */
    mode?: "audience" | "presenter";
    /** Slide ID or index to open on, and the build step. */
    initial?: {
        slide?: string | number;
        step?: number;
    };
    onPositionChange?: (position: DeckPosition & {
        id: string;
    }) => void;
    /** Where the Speaker button opens. Defaults to this page with `presenter=1`. */
    presenterHref?: string;
    /** `focus`: keys work while the deck has focus. `global`: anywhere on the page. */
    keyboard?: "focus" | "global";
    /**
     * `read` stacks every slide, fully built, with its talk track: for phones and for decks read alone.
     * `print` lays every slide out as a 16:9 page for printing or saving as PDF.
     */
    view?: "present" | "read" | "print";
    /**
     * Called when the viewer switches between presenting and the read view (Read, Present). A host
     * page can give a presented deck the whole window, for instance by scrolling past its own header.
     */
    onViewChange?: (view: "present" | "read") => void;
    /** Print each slide's headline and talk track beside it (the PDF / Print button and `view="print"`). */
    printNotes?: boolean;
    /** Run the storyline checks and show findings in the overview's Storyline tab. For authoring, not for the audience. */
    lint?: boolean | LintOptions;
    /**
     * Speaking budget in minutes. The speaker view paces against it (elapsed against where each slide
     * should start). Defaults to `lint.minutes`, else the talk tracks' own length at 135 words a minute.
     */
    minutes?: number;
    className?: string;
}
/**
 * Plays a deck: one transition grammar, build steps, keyboard, touch and buttons, an overview,
 * full screen and a synced speaker view. Slides are authored on a 1920×1080 canvas.
 */
export declare function DeckPlayer(props: DeckPlayerProps): import("react").JSX.Element;
