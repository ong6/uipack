import { type RefObject } from "react";
/** A build step whose view holds detail that the fully built slide hides (a bento tour stop). */
export interface DetailStop {
    step: number;
    /** The stop's cell ID (its `tour` entry). */
    id: string;
    /** What the step shows, for a caption: the detail's own title, else the cell's ID. */
    label: string;
}
/**
 * The detail stops a rendered slide declares. A part marks itself with `data-detail-stops` (the
 * steps, space-separated) and `data-tour` (the cell IDs per step); `Bento` does both. The read and
 * print views render one extra still per stop, so a forwarded deck keeps what the camera showed.
 */
export declare function detailStopsOf(root: Element | null): DetailStop[];
/** The detail stops inside `ref`, read after layout and again whenever `key` changes. */
export declare function useDetailStops(ref: RefObject<Element | null>, key: unknown): DetailStop[];
