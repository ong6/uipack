/**
 * Where messages show. The region is always there and starts empty, because a screen reader only announces
 * what changes in a region it already knows. The app has one, and each sheet one of its own: an open sheet
 * makes everything behind it inert.
 */
export declare function ToastRegion({ live }: {
    live: boolean;
}): import("react").JSX.Element;
