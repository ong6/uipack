import type { ReactNode } from "react";
import { type StorylineTemplateId } from "./storyline";
import type { DeckSlide } from "./types";
/**
 * A playable first draft of a storyline template: one slide per beat, with the template's example
 * short title and its fragment points (a presented deck), the title pattern and how to write it.
 * Every slide is a stub to replace: keep the `id` and `role`, rewrite `headline` and `points` with
 * your facts, then swap `render` for real content and add cue `notes`. `lintDeck` flags every slide
 * still missing its notes.
 */
export declare function starterDeck(template: StorylineTemplateId, { footer }?: {
    footer?: ReactNode;
}): DeckSlide[];
