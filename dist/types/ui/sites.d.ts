import type { MarkCell } from "../marks";
/** One sheet of a drawing set: a site, or a page of one site. */
export type Site = {
    /** What `current` names. */
    id: string;
    name: string;
    href: string;
    /** What a screen reader hears for its link, where the name alone could mean two places. Start it with `name`. */
    label?: string;
};
/** The author's four sites, in sheet order. The parts take any list like it. */
export declare const ongSites: readonly Site[];
/** The mark has four cells, so a set has at most four sheets. */
export declare const CELLS: readonly MarkCell[];
/** Where the current site is in its list, from 0. A wrong id throws, and names the right ones. */
export declare function indexOfSite(sites: readonly Site[], current: string): number;
/** The current sheet: its site, its number from 1 and its cell in the mark. A list longer than the mark throws. */
export declare function sheetOf(sites: readonly Site[], current: string): {
    site: Site;
    number: number;
    cell: MarkCell;
};
