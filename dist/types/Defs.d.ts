export interface DefsProps {
    /** Prefix for marker ids; keep unique per SVG on the page. */
    id: string;
}
/** Arrowhead markers. `url(#<id>-head)` and `url(#<id>-head-accent)`. */
export declare function Defs({ id }: DefsProps): import("react").JSX.Element;
