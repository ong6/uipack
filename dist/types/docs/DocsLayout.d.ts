import { type ReactNode } from "react";
import { type DocsMarkerCell, type DocsMarkerMorph, type DocsMarkerShape } from "./DocsMarkers";
export interface DocsNavItem {
    title: string;
    href: string;
    /** Sub-pages listed under this one (a page with several views). One level deep. */
    items?: DocsNavItem[];
    /** A caption shown above this item when it differs from the previous item's (a group inside a section). */
    group?: string;
}
export interface DocsSection {
    title: string;
    items: DocsNavItem[];
    /** Keys the section's open state and its search results. Default: the title. */
    id?: string;
    /** A small decorative icon before the title (16px, drawn in the section's hue). */
    icon?: ReactNode;
    /**
     * The section's navigation hue, any CSS colour (a role: `var(--site-hue-build)`). It marks only
     * the heading's icon, the current-page marker and search results; text keeps the ink roles.
     */
    hue?: string;
}
export interface DocsTocItem {
    id: string;
    title: string;
    level: 2 | 3;
}
export interface DocsLayoutProps {
    productTitle: string;
    productHref: string;
    docsTitle?: string;
    sections: DocsSection[];
    activeHref: string;
    onThisPage?: DocsTocItem[];
    previous?: DocsNavItem | null;
    next?: DocsNavItem | null;
    /** Light or dark for the layout, whatever the page is. Omitted, it follows the page. */
    theme?: "light" | "dark";
    /**
     * @deprecated It changes nothing. The layout has one palette, the style's `--ui-*` roles, so a
     * host sets its own colours by mapping those.
     */
    palette?: "warm" | "technical";
    /**
     * "prose" (the default) keeps the article at the 680px measure. "wide" lets the article column
     * grow to the space between the sidebar and the table of contents: prose still stops at 680px,
     * while a `DocsMarkdown` block flagged `wide` (a deck, a web page, a 3D scene) and any child
     * wrapped in `.uipack-docs__block[data-width="wide"]` take the full column.
     */
    width?: "prose" | "wide";
    /** The host's own banner (its logo and theme toggle) in place of the product / docs identity row. */
    header?: ReactNode;
    /**
     * The navigation below 900px. `true` (default): a disclosure above the page. `false`: none (the
     * host's header has its own menu). `"drawer"`: the sidebar slides in from the left as a modal
     * drawer, opened by the host's header button through `navigationOpen`.
     */
    mobileNavigation?: boolean | "drawer";
    /** With `mobileNavigation="drawer"`: whether the drawer is open. */
    navigationOpen?: boolean;
    /** With `mobileNavigation="drawer"`: the drawer asks to open or close (Escape, the scrim, its close button). */
    onNavigationOpenChange?: (open: boolean) => void;
    /** The sidebar's accessible name. Default "Documentation". */
    navigationLabel?: string;
    /**
     * Sections fold: each heading is a button with the section's page count, the current page's
     * section opens, and sub-pages hang from a tree line. Default false (every section open).
     */
    collapsible?: boolean;
    /**
     * How the current place is marked, in the sidebar and in "On this page". "bar" (default): a bar
     * beside the link. "plane" or "mark" (the uipack square mark): a marker that travels to the
     * current heading as the reader scrolls, and in the sidebar from the page the reader came from to
     * the current one, tinted with the section's hue. The plane flies a dotted path; the mark hops.
     */
    marker?: "bar" | DocsMarkerShape;
    /**
     * With `marker="mark"`: which of the mark's four cells is its dot, 0 to 3 in reading order (top
     * left, top right, bottom left, bottom right). Default 3, the mark as it is drawn everywhere.
     */
    markerLive?: DocsMarkerCell;
    /**
     * With `marker="mark"`: the dot's colour, any CSS colour. Default: the section's hue in the
     * sidebar and the accent in "On this page". The three squares are the ink.
     */
    markerColor?: string;
    /**
     * With `marker="mark"` and `markerMemory`: how the mark changes its dot's cell and colour on a
     * trip between pages whose marks differ. "none" (default): as its last hop lifts. "portal": it
     * stops before its last hop, a ring opens, the mark turns into it and comes back out changed.
     */
    markerMorph?: DocsMarkerMorph;
    /**
     * The sidebar's marker sets off on a trip from the page the reader left and lands in `ms`, so a
     * host can time something of its own to the landing; `changeAt` is when (ms into the trip) the
     * mark changes in its portal, when it does. Not called when it docks in place.
     */
    onMarkerTrip?: (ms: number, changeAt?: number) => void;
    /**
     * A sessionStorage key under which the sidebar remembers the page being left, its open sections
     * and its scroll, so the next page's marker travels from there. Default: none (it docks in place).
     */
    markerMemory?: string;
    /** The page's Markdown source as plain text ("View as Markdown"), shown above the page. */
    markdownHref?: string;
    /** Where to edit the page's source ("Edit on GitHub"), shown above the page. */
    editHref?: string;
    /** A short line before those links (where the page sits: its section, its parent page). */
    eyebrow?: ReactNode;
    /** Items in the same row as those links, before them: facts about the page, not its place (its style, say). */
    pageMeta?: ReactNode;
    /** The article's element: "section" (default) inside a host page that has its own main, or "main". */
    landmark?: "section" | "main";
    /** The article's id, the skip link's target. Default "docs-content". */
    contentId?: string;
    /** The article's accessible name. Default "Documentation content". */
    contentLabel?: string;
    /** Classes added to the article, for a host that styles its page there. */
    contentClassName?: string;
    children: ReactNode;
}
export declare function DocsLayout({ productTitle, productHref, docsTitle, sections, activeHref, onThisPage, previous, next, theme, width, header, mobileNavigation, navigationOpen, onNavigationOpenChange, navigationLabel, collapsible, marker, markerLive, markerColor, markerMorph, onMarkerTrip, markerMemory, markdownHref, editHref, eyebrow, pageMeta, landmark, contentId, contentLabel, contentClassName, children, }: DocsLayoutProps): import("react").JSX.Element;
