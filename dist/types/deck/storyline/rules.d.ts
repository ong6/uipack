import { WORDS_PER_MINUTE, type SpeechGuide } from "../../speech";
import type { SlideRole } from "./roles";
import type { StorylineTemplateId } from "./templates";
import { type DeckMode, type SlotName } from "../budgets";
/**
 * The minimal slide shape the linter reads. A `DeckSlide` already fits; add `role`, and
 * `headline` when the visible action title differs from the short overview `title`.
 */
export interface StorySlide {
    id: string;
    /** Short name. Used as the on-slide title when `headline` is absent. */
    title: string;
    role?: SlideRole;
    /** Talk track. A string is treated as `say`. */
    notes?: (SpeechGuide & {
        stops?: Record<string, string>;
    }) | string;
    /** The title shown on the slide: a short spoken verdict when presented, the full conclusion when read alone. */
    headline?: string;
    /** On-slide source line for the slide's numbers. */
    source?: string;
    /** The eyebrow above the headline, when the slide has one (optional, off by default), as data. */
    eyebrow?: string;
    /** The one-sentence lede under the headline, when the slide has one (optional, off by default), as data. */
    lede?: string;
    /** Body points, as data: 2–4 fragments, each within the `point` budget. */
    points?: readonly string[];
    /** Any other slot text the slide declares (quote, value, owner…), checked against `SLOT_BUDGETS`. */
    slots?: Partial<Record<SlotName, string>>;
}
export type LintSeverity = "error" | "warn" | "tip";
export type LintRule = "deck-empty" | "duplicate-id" | "title-present" | "title-claim" | "title-length" | "title-specific" | "one-idea" | "notes-present" | "number-source" | "roles-missing" | "answer-first" | "outcome-first" | "closing-ask" | "ask-concrete" | "role-repeat" | "deck-length" | "talk-time" | "template-beats" | "slot-budget" | "notes-cues" | "notes-echo" | "ask-scope" | "slide-shape" | "ai-tells" | "causal-claim";
export interface LintFinding {
    slideId?: string;
    rule: LintRule;
    severity: LintSeverity;
    message: string;
}
export interface LintOptions {
    /**
     * How the deck is meant to be read. `presented` (default): short titles, fragment points and cue
     * notes, for a speaker who talks freely. `read-alone`: full-sentence titles and a full talk track,
     * for a deck sent without its speaker (a pre-read, a forwarded deck, a consulting readout).
     */
    mode?: DeckMode;
    /** Applies the template's answer-first setting and its slide and time ranges. */
    template?: StorylineTemplateId;
    /** Speaking time budget in minutes. */
    minutes?: number;
    /** Override the answer-first check. Defaults to the template's setting, else true. */
    answerFirst?: boolean;
}
/** The checklist, for docs and UI. `severity` is the strongest a rule reports. */
export declare const LINT_RULES: Readonly<Record<LintRule, {
    severity: LintSeverity;
    check: string;
}>>;
/** The read-alone title limit; a presented title stops at `TITLE_WORDS.presented`. */
export declare const MAX_TITLE_WORDS: number;
export { WORDS_PER_MINUTE };
