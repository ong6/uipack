import type { SlideRole } from "./roles";
import type { StorySlide } from "./rules";
export declare const TOPIC_LABELS: Set<string>;
export declare const DATE_RE: RegExp;
/** Relative time that slides as the calendar moves: "next quarter", "soon", "going forward". */
export declare const RELATIVE_DATE_RE: RegExp;
export declare const DECISION_RE: RegExp;
/** Outcome words for slide one: what changed for the business. */
export declare const OUTCOME_RE: RegExp;
export declare function namedSource(text: string): boolean;
/** Titles that open like a topic, however long: "Overview of…", "How X works", "Status of…". */
export declare const TOPIC_OPENING_RE: RegExp;
/** The opening phrase that makes a title read as a topic, for the finding's message. */
export declare function topicOpening(title: string): string;
/** A closing slide that hands the room to questions instead of asking for something. */
export declare const QUESTIONS_SLIDE_RE: RegExp;
export declare function wordsOf(text: string): string[];
export declare function headlineOf(slide: StorySlide): string;
export declare function sayOf(notes: StorySlide["notes"]): string;
export declare function notesText(notes: StorySlide["notes"]): string;
export declare function normaliseLabel(text: string): string;
/** Whether `phrase` starts or ends with a known topic label. */
export declare function edgeLabel(phrase: string): string | undefined;
/** Strip numbers that are dates, quarters, versions or severities, then look for a digit. */
export declare function hasClaimNumber(text: string): boolean;
/**
 * An owner someone would recognise as themselves: a role ("platform leads", "VP Eng"), a named
 * team ("the payments team"), an @handle or "<Name> owns it". "We", "you", "the team" and a bare
 * capitalised word are not owners.
 */
export declare function hasOwner(text: string): boolean;
/** A date someone can put in a diary, said firmly: a clause with a date and no hedge ("Monday-ish", "maybe"). */
export declare function hasFirmDate(text: string): boolean;
/**
 * A claim is specific when it quantifies something: a number that isn't a date or a version, a
 * multiple or fraction ("twice", "a third"), a number word with its unit ("three weeks", "one
 * engineer") or two quantities compared ("one meeting, not three", "nine in ten"). A bare count
 * ("Two teams worked hard"), "no regressions" and a proper noun don't: "The new Kafka pipeline is
 * much better than before" says nothing.
 */
export declare function isSpecific(text: string): boolean;
/** Roles read from titles, for a deck with none tagged: enough to run answer-first and closing-ask. */
export declare function inferRoles(slides: readonly StorySlide[]): (SlideRole | undefined)[];
/**
 * The form a title takes, for the deck-shape check: a question, a "Topic: verdict" pair, a full
 * sentence (more than six words), or a short label or verdict. Humans mix these within a deck; a
 * template repeats one.
 */
export type TitleForm = "question" | "colon" | "sentence" | "short";
export declare function titleForm(title: string): TitleForm;
/** "X, not Y" and "not X, but Y": a contrast that corrects a misreading nobody made. */
export declare const NOT_CONTRAST_RE: RegExp;
/** A comparison bolted onto a claim: "…, twice as fast as March", "…, 3× faster than Q2". */
export declare const COMPARISON_KICKER_RE: RegExp;
/** Two clauses balanced on a semicolon: "Same teams and the same six months; only the order changed." */
export declare const SEMICOLON_CLAUSES_RE: RegExp;
/** A before/after comparison of two numbers: "61.2% → 63.0%", "from 40 to 9 a week", "9 a week, was 40", "Sep vs Oct". */
export declare const BEFORE_AFTER_RE: RegExp;
/** A verb that claims a cause: "Cached cards lifted checkout", "drove", "because", "thanks to". */
export declare const CAUSAL_RE: RegExp;
/** A cue that says how the comparison was made: "two windows, before and after". The older "not a controlled test" still counts. */
export declare const NOT_A_TEST_RE: RegExp;
/** A stage direction with no content of its own: "Point at the 9", "Walk the figure left to right", "Pause". */
export declare const STAGE_DIRECTION_RE: RegExp;
/**
 * A topic label rather than a spoken verdict: no quantity, no date, no "Topic: value" or arrow,
 * and no verb ("Crash rate", "Same work on iOS", "Slower starts?"). A verdict says something the
 * speaker can say aloud ("Crashes down by two thirds", "Start time: 0.2 s slower", "Will the cache
 * hold?"). Labels suit agenda and section slides; a content slide states what it shows.
 */
export declare function isLabelTitle(title: string): boolean;
/** The content words of a text, as rough roots. */
export declare function contentRoots(text: string): string[];
/**
 * How much of a slide's `say` only repeats the slide: the share of its content words (source lines
 * aside) that already appear in the title, points, lede or slots. `words` is how many it compared.
 */
export declare function notesEcho(slide: StorySlide): {
    share: number;
    words: number;
};
/**
 * Whether an ask says what is decided or done: a decision verb followed by its object ("approve
 * Spanish and French", "review the sync design doc"), or a title with something left once its
 * verb, owner words and date are gone ("Schema freeze from 20 May", "One more engineer by July").
 * "Approve by 15 January 2027" and "Decide by 14 March" have no object.
 */
export declare function hasAskObject(headline: string, shown: string): boolean;
/**
 * Whether an ask names what it costs: a quantity that isn't a date ("one engineer for about three
 * weeks", "400 articles", "$40k"), or says plainly that it costs nothing.
 */
export declare function hasAskCost(text: string): boolean;
/** Whether a slide's text states a cost: a quantity with a cost word ("one engineer for about three weeks", "$40k"). */
export declare function statesCost(text: string): boolean;
