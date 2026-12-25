import { type Site } from "./sites";
export interface SiteSetProps {
    /** Every site of the set, in order. Default: `ongSites`. The mark has four cells, so a fifth site gets no mark. */
    sites?: readonly Site[];
    /** The id of the site the reader is on. */
    current: string;
    /** Whose sites they are. Leave it out where the footer already has the name. */
    by?: string;
    /** Where the name links to. */
    href?: string;
    /** The element around the row. Default `div`: the row sits in a footer the site already has. */
    as?: "div" | "footer" | "nav" | "section";
    className?: string;
}
/**
 * One row for a site's own footer that says which sites belong together: "One of four sites by …", then
 * each site with its cell of the mark. The current site is not a link. It has no box and no fill, and
 * takes the footer's face and colour. A set of one says only whose it is.
 */
export declare function SiteSet({ sites, current, by, href, as: Root, className }: SiteSetProps): import("react").JSX.Element | null;
