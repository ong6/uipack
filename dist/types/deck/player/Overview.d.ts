import type { LintFinding } from "../storyline";
import type { DeckSlide, DeckTheme } from "../types";
/** The All slides dialog: a grid of thumbnails, or the storyline with its checks. */
export declare function Overview({ slides, index, theme, findings, onPick, onClose, }: {
    slides: DeckSlide[];
    index: number;
    theme?: DeckTheme;
    findings?: LintFinding[];
    onPick: (index: number) => void;
    onClose: () => void;
}): import("react").JSX.Element;
