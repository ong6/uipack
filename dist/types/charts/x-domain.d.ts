/** The x keys of a SeriesChart, in the order they are drawn. */
/** The value to sort by when every key is a number, or every key is an ISO date; else null. */
export declare function xValue(xs: readonly string[]): ((x: string) => number | null) | null;
/**
 * Every series' keys, once each, in the order they first appear. Names such as "Jul" and "Aug"
 * have no order but the author's, so only keys that are all numbers or all ISO dates are sorted.
 */
export declare function xDomainOf(series: readonly {
    points: readonly {
        x: string;
    }[];
}[]): string[];
/**
 * Where a marker sits: on its own key, or for numbers and dates on the first key after it. -1 when
 * it has no place.
 */
export declare function markerIndex(domain: readonly string[], x: string): number;
