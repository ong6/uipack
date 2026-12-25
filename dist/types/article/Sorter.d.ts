import type { ReactNode } from "react";
export interface SorterBin {
    /** Unique within the sorter; items name it in `bin`. */
    id: string;
    label: ReactNode;
    /** One short line under the label. */
    note?: ReactNode;
}
export interface SorterItem {
    /** Unique within the sorter; part of the radio's id (`<sorter id>-<item id>`). */
    id: string;
    /** The radio's label. */
    label: ReactNode;
    /** The id of the bin it belongs in. */
    bin: string;
    /** Why it belongs there: shown under the bin's name when the item is chosen. */
    why: ReactNode;
}
export type SorterHeadingLevel = 2 | 3 | 4 | 5 | 6 | "none";
export interface SorterProps {
    /** Scopes the radio group's name and every id inside; unique on the page. Letters, digits, - and _. */
    id: string;
    /** The group's name, e.g. "Where does this need go?". Drawn uppercase; names the radio group. */
    label: ReactNode;
    /** One short line under the label, e.g. "Pick a need to see where it belongs." */
    note?: ReactNode;
    /** The destinations, 2 to 5. */
    bins: SorterBin[];
    /** The things to sort, 3 to 9. */
    items: SorterItem[];
    /** The item chosen at first. Default: the first. */
    defaultItem?: string;
    /** The label's element: "none" (default) a `p`, out of the outline like the other parts' labels; a number, that heading. */
    headingLevel?: SorterHeadingLevel;
    /** Break out of the text column to the figure slot (`--uipack-article-wide`), like a wide NoteCluster. */
    wide?: boolean;
    className?: string;
}
export declare function Sorter({ id, label, note, bins, items, defaultItem, headingLevel, wide, className }: SorterProps): import("react").JSX.Element;
