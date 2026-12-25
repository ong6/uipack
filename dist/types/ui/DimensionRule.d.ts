import type { ReactNode } from "react";
export interface DimensionRuleProps {
    /** A short measure or name set in a gap in the line. */
    label?: ReactNode;
    className?: string;
}
/**
 * The dimension line of a drawing: a hairline with a tick at each end. It opens a main section where
 * a page would otherwise draw a plain hairline. It takes the text colour, so it also works on a dark
 * band. Without a label it is hidden from screen readers.
 */
export declare function DimensionRule({ label, className }: DimensionRuleProps): import("react").JSX.Element;
