import type { ReactNode } from "react";
import type { DeckSlide } from "./types";
interface Frame {
    /** Optional, off by default: the section this slide sits in, 1–4 words. */
    eyebrow?: string;
    /** The title: a 2–5 word spoken verdict when presented (a label only on a cover, section or mechanism slide), the conclusion as a sentence when read alone. */
    headline: string;
    footer?: ReactNode;
}
export interface PointsSlideProps extends Frame {
    /** 2–4 fragments that carry the numbers and cues ("p95 198 ms, half of March", "5 indexes → 1"). */
    points: readonly string[];
    /** The named artifact behind the numbers, shown over the footer. */
    source?: string;
}
/** Points: a short title and the fragments the speaker talks from. The default for a presented deck. */
export declare function PointsSlide({ eyebrow, headline, points, source, footer }: PointsSlideProps): import("react").JSX.Element;
export interface SectionSlideProps extends Frame {
    /** The part number, e.g. "02". */
    number: string;
    /** Optional: one plain sentence on what this part covers. */
    lede?: string;
}
/** Section: a divider that still makes a claim. The part number fills the body, large, in the accent. */
export declare function SectionSlide({ eyebrow, headline, number, lede, footer }: SectionSlideProps): import("react").JSX.Element;
export interface QuoteSlideProps extends Frame {
    /** What someone said, at most two sentences. */
    quote: string;
    /** Who said it, by role ("Payments lead, review 7"). */
    attribution: string;
}
/** Quote: the headline states what the quote proves; the body holds the words, in the display face. */
export declare function QuoteSlide({ eyebrow, headline, quote, attribution, footer }: QuoteSlideProps): import("react").JSX.Element;
export interface FactSlideProps extends Frame {
    /** The one number, at most six characters ("198", "$8.40"). */
    value: string;
    /** What it counts ("ms at p95"). */
    unit?: string;
    /** The comparison and window ("from 412 ms in Q2"). */
    baseline: string;
    /** The named artifact behind it. */
    source?: string;
}
/** Fact: one number with its unit and baseline, read from across the room. */
export declare function FactSlide({ eyebrow, headline, value, unit, baseline, source, footer }: FactSlideProps): import("react").JSX.Element;
export interface EndSlideProps extends Frame {
    /** The decision or action asked for. */
    action: string;
    /** Who decides or acts: a team or a role. */
    owner: string;
    /** A calendar date. */
    date: string;
    lede?: string;
}
/** End: the ask in a few words, then its three parts in a row: the action, the owner and the date. */
export declare function EndSlide({ eyebrow, headline, action, owner, date, lede, footer }: EndSlideProps): import("react").JSX.Element;
/** What every factory takes besides its archetype's slots: the slide's identity, role and talk. */
type SlideMeta = Omit<DeckSlide, "render" | "headline" | "eyebrow" | "lede" | "slots" | "source" | "points">;
/** A points slide as a `DeckSlide`: the title and points as data, so `lintDeck` reads both. */
export declare function pointsSlide({ eyebrow, headline, points, source, footer, ...meta }: SlideMeta & PointsSlideProps): DeckSlide;
/** A section divider as a `DeckSlide`, its words as data. */
export declare function sectionSlide({ eyebrow, headline, number, lede, footer, ...meta }: SlideMeta & SectionSlideProps): DeckSlide;
/** A quote slide as a `DeckSlide`. */
export declare function quoteSlide({ eyebrow, headline, quote, attribution, footer, ...meta }: SlideMeta & QuoteSlideProps): DeckSlide;
/** A fact slide as a `DeckSlide`. Its `source` also satisfies the number-source check. */
export declare function factSlide({ eyebrow, headline, value, unit, baseline, source, footer, ...meta }: SlideMeta & FactSlideProps): DeckSlide;
/** An end slide (the ask) as a `DeckSlide`. */
export declare function endSlide({ eyebrow, headline, action, owner, date, lede, footer, ...meta }: SlideMeta & EndSlideProps): DeckSlide;
export {};
