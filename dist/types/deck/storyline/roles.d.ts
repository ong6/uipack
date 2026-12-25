import type { TransitionKind } from "../transitions";
/**
 * The job a slide does in the argument. Thirteen roles cover every beat of the six storylines
 * below; each maps to one question a listener silently asks. `cover` and `appendix` frame the
 * talk; the other eleven carry it.
 */
export type SlideRole = "cover" | "answer" | "context" | "problem" | "evidence" | "mechanism" | "option" | "recommendation" | "plan" | "risk" | "ask" | "demo" | "appendix";
export interface SlideRoleInfo {
    label: string;
    /** The listener's question this slide answers. */
    question: string;
    /** What a slide in this role must do. */
    job: string;
}
export declare const SLIDE_ROLES: Readonly<Record<SlideRole, SlideRoleInfo>>;
/** Roles whose titles must quantify their claim; a plan needs a date or a number. */
export declare const QUANTIFIED_ROLES: readonly SlideRole[];
/** Roles that may sit next to themselves: stacked findings, a zoom through parts, demo steps, backup. */
export declare const REPEATABLE_ROLES: readonly SlideRole[];
/** How a beat should arrive in the deck player: one of its authored transitions. `advance` unless the story needs the other two. */
export type StoryMove = Extract<TransitionKind, "advance" | "morph" | "zoom">;
