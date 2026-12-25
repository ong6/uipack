import { type MarkCell } from "../marks";
import { type Site } from "./sites";
export interface SiteMarkProps {
    /** The set, up to four sites in sheet order. Default: `ongSites`. */
    sites?: readonly Site[];
    /** The id of the site the reader is on: the dot sits on its cell. */
    current: string;
    /** Width and height in px. Default 22. */
    size?: number;
    /** The dot hops in from the next cell once, when the page loads. Default true. */
    hop?: boolean;
    className?: string;
}
/**
 * The 2x2 mark, one cell per site, with the dot on the site the reader is on. It goes beside the
 * site's name inside the home link, and says nothing to a screen reader: the name does.
 *
 * The squares take the text colour and the dot the accent fill. The dot hops once more when the link
 * around it is pointed at or focused. The movement is CSS (ui.css), so the mark needs no JavaScript.
 */
export declare function SiteMark({ sites, current, size, hop, className }: SiteMarkProps): import("react").JSX.Element;
/** The mark itself, with its dot on `cell` in the colour `dot`. `SiteMark` and `SiteSet` draw it. */
export declare function Mark({ cell, dot, size, hop, className, }: {
    cell: MarkCell;
    dot?: string;
    size: number;
    hop?: boolean;
    className?: string;
}): import("react").JSX.Element;
