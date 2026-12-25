import type { DocsNavItem, DocsSection } from "./DocsLayout";
import { type DocsMarkerCell, type DocsMarkerMorph, type DocsMarkerShape } from "./DocsMarkers";
/** Every item, sub-pages included, in reading order. */
export declare function flatItems(items: DocsNavItem[]): DocsNavItem[];
export interface SectionNavigationProps {
    sections: DocsSection[];
    activeHref: string;
    label: string;
    collapsible: boolean;
    marker: "bar" | DocsMarkerShape;
    /** The mark's live cell and its dot's colour (DocsLayout's `markerLive` and `markerColor`). */
    live?: DocsMarkerCell;
    dot?: string;
    memoryKey?: string;
    /** The marker sets off on a trip that lands in `ms` (DocsLayout's `onMarkerTrip`). */
    onTrip?: (ms: number, changeAt?: number) => void;
    /** How the mark changes between sections on a trip (DocsLayout's `markerMorph`). */
    morph?: DocsMarkerMorph;
    /** This copy plays the trip from the remembered page (the sidebar; the drawer and disclosure dock in place). */
    travels: boolean;
}
/**
 * The sections and their pages. Collapsible, a section's heading is a button with its page count;
 * the current section is open from the first render (and, after a page change, any the reader had
 * open): the marker's trip is decoration and nothing waits for it. With a travelling marker, a
 * decorative SVG over the left edge draws it and its trail.
 */
export declare function SectionNavigation({ sections, activeHref, label, collapsible, marker, live, dot, memoryKey, onTrip, morph, travels, }: SectionNavigationProps): import("react").JSX.Element;
