import type { ReactNode } from "react";
export interface LayerHeadProps {
    /** The layer's number; a number is padded to two digits (8 → "08"). */
    index: number | string;
    /** The zone the layer belongs to, e.g. "Serving and product". Drawn uppercase. */
    zone?: ReactNode;
    /** The one number that shows the layer's constraint. */
    metric?: {
        value: ReactNode;
        label?: ReactNode;
    };
    /** A link back to the article's diagram; renders "↑ Map" (the arrow is CSS, so the link's name is "Map"). */
    mapHref?: string;
    /** Text of that link. Default "Map". */
    mapLabel?: string;
    /** Read before the number by screen readers. Default "Layer". */
    indexLabel?: string;
    id?: string;
    className?: string;
}
/**
 * A compact strip shown just above a layer's heading. It does not replace the
 * heading, which stays in the page outline. One line from 560px; narrower, the
 * metric moves under the index and zone.
 */
export declare function LayerHead({ index, zone, metric, mapHref, mapLabel, indexLabel, id, className, }: LayerHeadProps): import("react").JSX.Element;
export interface TermListProps {
    /** The terms to learn, in order. They are not links. */
    terms: ReactNode[];
    /** Default "Learn". */
    label?: ReactNode;
    id?: string;
    className?: string;
}
/** "Learn": a label, then the terms as square tags that wrap. */
export declare function TermList({ terms, label, id, className }: TermListProps): import("react").JSX.Element;
export type CalloutKind = "selftest" | "note";
export interface CalloutProps {
    /** "selftest": a question to answer before moving on, labelled "Self-test" with a square marker. "note": generic. */
    kind?: CalloutKind;
    /** Overrides the label: default "Self-test" or "Note". */
    label?: ReactNode;
    /** Inline content (text, links, emphasis). */
    children: ReactNode;
    id?: string;
    className?: string;
}
/** A node box with a label: the section's self-test question, or a short aside. */
export declare function Callout({ kind, label, children, id, className }: CalloutProps): import("react").JSX.Element;
export interface ChangeNoteProps {
    /** Default "What changed". */
    label?: ReactNode;
    /** A short span after the label, e.g. "2025–26". */
    kicker?: ReactNode;
    /** Inline content: the owner's paragraph, links and all. */
    children: ReactNode;
    id?: string;
    className?: string;
}
/** "What changed": quieter than a Callout, no fill, a 1.25px rule on the left. */
export declare function ChangeNote({ label, kicker, children, id, className }: ChangeNoteProps): import("react").JSX.Element;
export interface LinkItem {
    href: string;
    title: ReactNode;
    /** Shown after the title in mono. Default: the href's host name ("arxiv.org"); `false` hides it. */
    domain?: string | false;
}
export interface LinkListProps {
    /** Default "Go deeper". */
    label?: ReactNode;
    links?: LinkItem[];
    /** Inline content after the rows, or instead of them: the fallback when links cannot be split out. */
    children?: ReactNode;
    id?: string;
    className?: string;
}
/** "Go deeper": a label, then compact link rows, each with its domain in mono. */
export declare function LinkList({ label, links, children, id, className }: LinkListProps): import("react").JSX.Element;
