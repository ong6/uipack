import { type ReactNode } from "react";
export interface SectionProps {
    /** Makes the section a link target. */
    id?: string;
    title: ReactNode;
    /** A few words over the title: a kind or a place, not a second title. */
    eyebrow?: ReactNode;
    /** What to know before the content. It sits beside the title where there is room. */
    note?: ReactNode;
    /** Opens the section with a `DimensionRule`. Default false. */
    rule?: boolean;
    /** The heading's level. Default 2. */
    level?: 2 | 3 | 4;
    className?: string;
    children?: ReactNode;
}
/** A page section named by its heading: an optional dimension line, the title with its note, then the content. */
export declare function Section({ id, title, eyebrow, note, rule, level, className, children }: SectionProps): import("react").JSX.Element;
