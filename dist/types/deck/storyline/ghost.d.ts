import { type SlideRole } from "./roles";
import type { StorySlide } from "./rules";
export interface StorylineEntry {
    /** 1-based slide number. */
    number: number;
    id: string;
    /** The action title (`headline`, else `title`). */
    title: string;
    role?: SlideRole;
    roleLabel?: string;
    appendix: boolean;
}
/** The ghost deck: titles in order with their roles. Read it alone; it should tell the argument. */
export declare function storylineOf(slides: readonly StorySlide[]): StorylineEntry[];
/** The ghost deck as plain text, one line per slide, for copying into a doc or a review. */
export declare function formatStoryline(slides: readonly StorySlide[]): string;
