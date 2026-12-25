import type { SlideRole, StoryMove } from "./roles";
import type { StorySlide } from "./rules";
import type { DeckMode } from "../budgets";
export interface StoryBeat {
    role: SlideRole;
    /** What this beat must achieve. */
    purpose: string;
    /** The short title's shape, with `<placeholders>`: a verdict, a question, or a label on a mechanism or demo beat. */
    titlePattern: string;
    /** A filled short title for a generic engineering project (presented). Illustrative, not real data. */
    example: string;
    /** The example's body: 2–4 fragments that carry the numbers and cues (presented). */
    points: readonly string[];
    /** The same beat as a full-sentence title, for a deck read without its speaker (read-alone). */
    readAlone: string;
    /** How to write it well, and the common mistake. */
    guidance: string;
    /** Suggested arrival. Omitted means `advance`. */
    move?: StoryMove;
    /** The beat can be dropped in a short version. */
    optional?: boolean;
    /** The beat can expand into several consecutive slides. */
    repeatable?: boolean;
}
export type StorylineTemplateId = "project-update" | "decision-request" | "deep-dive" | "launch-demo" | "postmortem" | "review-highlights";
export interface StorylineTemplate {
    id: StorylineTemplateId;
    name: string;
    /** When to reach for it. */
    use: string;
    /** Presented slides, appendix excluded. */
    slides: {
        min: number;
        max: number;
    };
    /** Speaking time in minutes, discussion excluded. */
    minutes: {
        min: number;
        max: number;
    };
    /** Whether the answer or recommendation must land in the first three content slides. */
    answerFirst: boolean;
    /**
     * What leadership remembers a week later, if the deck works. Write slide one and the ask so
     * these are the things a reader can repeat; everything else is support.
     */
    remember: string;
    beats: readonly StoryBeat[];
}
export declare const STORYLINE_TEMPLATES: readonly StorylineTemplate[];
export declare function getStorylineTemplate(id: StorylineTemplateId): StorylineTemplate;
/**
 * A template's examples as a scaffold deck: one slide per beat, ready to rewrite. Presented (the
 * default), each slide is the short title and its points; read-alone, the full-sentence title.
 */
export declare function templateOutline(template: StorylineTemplate | StorylineTemplateId, { mode }?: {
    mode?: DeckMode;
}): StorySlide[];
