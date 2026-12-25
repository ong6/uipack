import { type SlideRole } from "./roles";
import { type StorylineTemplate } from "./templates";
import { type DeckMode } from "../budgets";
import { type LintFinding, type LintOptions, type LintRule, type LintSeverity, type StorySlide } from "./rules";
/** What every check reads: the deck, its options, and what is derived from them once. */
interface LintContext {
    slides: readonly StorySlide[];
    options: LintOptions;
    /** Presented (the default) or read-alone: sets the title length, where quantities may sit and what notes are. */
    mode: DeckMode;
    template?: StorylineTemplate;
    /** Whether the answer-first checks run: the option, else the template's setting, else true. */
    answerFirst: boolean;
    /** Roles read from the titles when no slide has one; undefined when the author tagged roles. */
    inferred?: (SlideRole | undefined)[];
    /** A slide's role: the author's, else the inferred one. */
    roleAt: (slide: StorySlide) => SlideRole | undefined;
    /** The slides presented: all but the appendix. */
    presented: readonly StorySlide[];
    /** The presented slides whose role is the ask. */
    asks: readonly StorySlide[];
}
type Report = (severity: LintSeverity, message: string, slideId?: string) => void;
/** One rule of the checklist (`LINT_RULES` has its wording) and the check that reports it. */
export interface LintCheck {
    rule: LintRule;
    check: (deck: LintContext, report: Report) => void;
}
/** Share of a presented slide's note words already on the slide at which the note only repeats it. */
export declare const ECHO_SHARE = 0.55;
/**
 * The checks, in the order their findings are listed: the deck's identity, then each slide's title
 * and notes, then the storyline (answer, ask, rhythm, beats), then length. A slide's own findings
 * keep this order. Every other check assumes at least one slide, so `deck-empty` stops the run.
 */
export declare const LINT_CHECKS: readonly LintCheck[];
/**
 * Check a deck's argument: titles that fit the mode (short spoken verdicts when presented, full
 * conclusions when read alone), answer first, a concrete closing ask, role rhythm,
 * talk tracks, sources for numbers, and length against the time budget. Runs `LINT_CHECKS` in
 * order. Pure; no DOM.
 */
export declare function lintDeck(slides: readonly StorySlide[], options?: LintOptions): LintFinding[];
/** Estimated speaking time of the presented slides' `say` text, in seconds. */
export declare function talkSeconds(slides: readonly StorySlide[]): number;
export {};
