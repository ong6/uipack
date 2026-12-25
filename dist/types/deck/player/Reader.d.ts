import type { DeckSlide, DeckTheme } from "../types";
/**
 * Every slide, fully built, with its claim as the heading and its talk track underneath. Reads
 * like a document. A slide whose camera tour shows detail (a bento) adds a still per detail, so a
 * reader sees what the presenter showed.
 *
 * `index` is the deck's current slide: the head's Present button starts there. When `open` is set,
 * the reader opens at that slide (scrolled to it), and `open.focus` also focuses its Present from
 * here button, so switching back from presenting keeps the reader's place.
 */
export declare function Reader({ slides, theme, index, open, onPresent, }: {
    slides: DeckSlide[];
    theme?: DeckTheme;
    index?: number;
    open?: {
        focus: boolean;
    } | null;
    onPresent: (index: number) => void;
}): import("react").JSX.Element;
