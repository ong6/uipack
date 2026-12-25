/**
 * Slot text budgets: how much text each slot of the shared slide region map holds before it stops
 * reading at a glance (docs/system/writing/general.md, "Slot budgets"; layout/deck-slide.md,
 * "Regions"). Every archetype fills these slots, so a budget holds in every layout and every style.
 * `lintDeck` reports a slot over budget as `slot-budget`.
 *
 * Plain data and pure functions, no React: a CLI or an editor can read it.
 */
/** A named slot of the slide region map. */
export type SlotName = "title" | "eyebrow" | "headline" | "lede" | "point" | "label" | "quote" | "attribution" | "value" | "unit" | "baseline" | "number" | "action" | "owner" | "date" | "source";
/** What the slot does when its text runs past the box (the CSS the archetypes ship). */
export type SlotOverflow = 
/** Wraps onto more lines, balanced; the region below moves down. */
"wrap-balance"
/** Wraps onto more lines; the region below moves down. */
 | "wrap"
/** Stays on one line and is clipped with an ellipsis; the full text stays in the DOM. */
 | "ellipsis";
export interface SlotBudget {
    /** Where the slot sits and what it says, for docs and lint messages. */
    role: string;
    minWords?: number;
    maxWords?: number;
    /** Most characters; for a number or a code, where words do not measure it. */
    maxChars?: number;
    /** Most lines at the slot's measure (`charsPerLine`, an estimate for Plex Sans at the slot's size). */
    maxLines?: number;
    charsPerLine?: number;
    /** Most sentences: one for a lede, never a sentence in a label. */
    maxSentences?: number;
    overflow: SlotOverflow;
}
/**
 * How a deck is meant to be read, which sets how long its titles run:
 * - `presented` (default): the speaker is in the room. A title is a 2–5 word label or spoken
 *   verdict ("Search: twice as fast since March"), the points carry the numbers as fragments, and
 *   the speaker says the full claim aloud from cue notes.
 * - `read-alone`: the deck travels without the speaker (a pre-read, a forwarded deck, a consulting
 *   readout). Each title is the full conclusion as one sentence, so the titles alone tell the argument.
 */
export type DeckMode = "presented" | "read-alone";
/**
 * Most words in a title, by mode: past `presented`, a title is a sentence to read out rather than a
 * cue to talk from (rule `title-length`). The read-alone limit is also `MAX_TITLE_WORDS`.
 */
export declare const TITLE_WORDS: Readonly<Record<DeckMode, number>>;
/** Most body points on one slide: more than four is a second idea or an appendix table. */
export declare const MAX_POINTS = 4;
/**
 * What a presented title aims for. The check (`title-length`) stops at `TITLE_WORDS.presented`;
 * the docs and the lint message say both: "aim for 2–5 words; the check stops at 6".
 */
export declare const PRESENTED_TITLE_AIM: readonly [min: number, max: number];
/** Most words in a presented slide's `say`: cues, not a script (rule `notes-cues`). */
export declare const NOTE_CUE_WORDS = 60;
/**
 * The budget table. Sizes are canvas pixels on the 1920×1080 slide, so the measures hold at any
 * screen size. The headline row is the read-alone ceiling; a presented deck's titles stop at
 * `TITLE_WORDS.presented` words (rule `title-length`).
 */
export declare const SLOT_BUDGETS: Readonly<Record<SlotName, SlotBudget>>;
type Range = readonly [min: number, max: number];
/**
 * Guidance ranges on top of the hard budgets above, in one place: the writing docs state them
 * through generated blocks (`npm run docs:sync`), so no guide can contradict the linter. A range
 * is what to aim for; where a check exists, its cap is the budget it reads.
 */
export declare const WORD_GUIDES: {
    readonly presentedTitle: {
        readonly aim: Range;
        readonly max: number;
    };
    readonly readAloneTitle: Range;
    readonly webSectionHead: Range;
    readonly drawingLabel: Range;
    readonly pointsPerSlide: Range;
    readonly pointWords: number;
    readonly cueWords: number;
};
/** Words as a reader counts them: separators like "·" and "—" are not words. */
export declare const slotWords: (text: string) => string[];
/** Sentences: a full stop, question or exclamation mark followed by a space and a capital, or the end. */
export declare function slotSentences(text: string): number;
/** Estimated lines at the slot's measure, wrapping on words. */
export declare function slotLines(text: string, charsPerLine: number): number;
/** What is wrong with `text` in `slot`, as short reasons; empty when it fits. */
export declare function slotProblems(slot: SlotName, text: string): string[];
export {};
