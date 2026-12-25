import type { ReactNode } from "react";
/** Whether a change is good news. It colours the change and its trend; the sign says which way it went. */
export type StatTone = "pos" | "neg" | "neutral";
export interface StatTile {
    label: string;
    value: ReactNode;
    /** The change, with its sign: "+14 on last month". */
    delta?: string;
    /** Default "neutral". A rise can be bad: churn going up is "neg". */
    tone?: StatTone;
    /** Past values, oldest first, drawn as a small line. */
    trend?: number[];
}
export interface StatTilesProps {
    items: readonly StatTile[];
    className?: string;
}
/** A few headline numbers in one ruled box, as a description list. The trend lines are decoration: the change says it in words. */
export declare function StatTiles({ items, className }: StatTilesProps): import("react").JSX.Element;
