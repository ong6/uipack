import type { ElementType, ReactNode } from "react";
/** Joins class names, leaving out the empty ones. */
export declare const classes: (...names: (string | false | null | undefined)[]) => string;
export interface UiLink {
    label: string;
    href: string;
    /** Leaves the site: opens a new tab, with an arrow after the label. */
    external?: boolean;
}
/**
 * One link of a header or footer. A link inside the site uses `as` (a framework's link component);
 * one that leaves it is always a plain anchor.
 */
export declare function UiAnchor({ link: { label, href, external }, as: Anchor, className, current, }: {
    link: UiLink;
    as?: ElementType;
    className?: string;
    current?: boolean;
}): ReactNode;
