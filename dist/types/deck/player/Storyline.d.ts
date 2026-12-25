import { type LintFinding } from "../storyline";
import type { DeckSlide } from "../types";
/** The ghost deck: headlines in order with their roles. Read alone, it should carry the argument. */
export declare function Storyline({ slides, index, findings, onPick, }: {
    slides: DeckSlide[];
    index: number;
    findings?: LintFinding[];
    onPick: (index: number) => void;
}): import("react").JSX.Element;
