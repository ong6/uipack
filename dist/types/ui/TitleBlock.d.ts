import type { ElementType, ReactNode } from "react";
import { type UiLink } from "./links";
import { type Site } from "./sites";
export interface TitleBlockProps {
    /** The set, up to four sites in sheet order. Default: `ongSites`. A set of one gets no sheet number and no mark. */
    sites?: readonly Site[];
    /** The id of the site the reader is on. */
    current: string;
    /** Who made it. */
    drawnBy: ReactNode;
    /** Printed as given. Leave it out where a page has no date. */
    date?: ReactNode;
    /** The site's own footer links. */
    links?: readonly UiLink[];
    /** The legal line. */
    note?: ReactNode;
    /** The framework's link component, for the links that stay on the site. */
    linkAs?: ElementType;
    /** Anything else the footer holds, such as a site map. It gets a strip of its own under the title row. */
    children?: ReactNode;
    /** `div` when a `<footer>` is already around it. Default `footer`. */
    as?: "footer" | "div";
    className?: string;
}
/**
 * The site footer, drawn as an engineering drawing's title block: the sheet's title, who drew it, the
 * date and sheet number, and the mark, large, whose cells link to the other sheets of the set.
 *
 * It lays itself out from its own width, so it works in a wide footer and in a text column. Colours,
 * faces and corners are roles, so it takes the look of the site it is on. It suits a site that looks
 * like a drawing; a site with a footer of its own adds a `SiteSet` to it instead.
 */
export declare function TitleBlock({ sites, current, drawnBy, date, links, note, linkAs, children, as: Root, className, }: TitleBlockProps): import("react").JSX.Element;
