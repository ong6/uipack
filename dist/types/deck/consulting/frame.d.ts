import { type ReactNode } from "react";
export interface TrackerProps {
    /** Section names, in deck order. */
    sections: readonly string[];
    /** The current section: its index or its name. */
    current: number | string;
}
/** Section breadcrumb across the top. The current section is marked by a filled square, weight and an underline, not colour alone. */
export declare function Tracker({ sections, current }: TrackerProps): import("react").JSX.Element;
export interface ConsultingSlideProps {
    /** Section breadcrumb. Pass `{ sections, current }`. */
    tracker?: TrackerProps;
    /** The action title: one full-sentence takeaway, at most two lines. Wrap a number in `Morph as="span"` to carry it between slides. */
    title: ReactNode;
    /** Unit and period: "Revenue, $M, FY22–FY25". */
    subtitle?: ReactNode;
    /** A stamp at the top right: "Illustrative", "Preliminary", "Draft". */
    sticker?: ReactNode;
    /** A "So what" strip under the body. For a column instead, put a `SoWhat` in the grid. */
    takeaway?: ReactNode;
    takeawayLabel?: ReactNode;
    /** Numbered footnotes. Reference them in the body with `<Ref n={1} />`. */
    notes?: readonly ReactNode[];
    /** The source line, without the "Source:" prefix. */
    source?: ReactNode;
    /** Short deck name in the footer, beside the page number. */
    label?: ReactNode;
    /** Explicit 1-based page number for standalone renders outside DeckPlayer (defaults to slide index + 1). */
    slideNumber?: number;
    /** Grid rows of the 12-column body, as `grid-template-rows`. Defaults to one row that fills the slide. */
    rows?: string;
    className?: string;
    children?: ReactNode;
}
/**
 * The dense consulting frame on the 1920×1080 canvas: tracker, action title, subtitle, a 12-column
 * body grid of `Panel`s, an optional "So what", a sticker, and a footer with numbered notes, the
 * source and the page number.
 */
export declare function ConsultingSlide({ tracker, title, subtitle, sticker, takeaway, takeawayLabel, notes, source, label, slideNumber, rows, className, children, }: ConsultingSlideProps): import("react").JSX.Element;
/** A footnote marker, matching a numbered note in the slide footer. */
export declare function Ref({ n }: {
    n: number;
}): import("react").JSX.Element;
export interface GridPlacement {
    /** Columns of the 12-column grid this spans. Default 12. */
    cols?: number;
    /** Rows this spans. Default 1. */
    rows?: number;
    /** Explicit start column (1–12). Default: next free cell. */
    col?: number;
    /** Explicit start row. */
    row?: number;
}
export interface PanelProps extends GridPlacement {
    /** What the panel shows, as a short claim or label. */
    title: ReactNode;
    /** Unit and period line under the title: "$ per order, FY25". */
    unit?: ReactNode;
    /** A short highlighted note at the top right: "Top 2 = 61% of excess". */
    callout?: ReactNode;
    /** Makes the panel a `Morph`, so a `{ zoom: morphId }` slide can open out of it. */
    morphId?: string;
    /** `accent` draws the edge in the accent: the panel the slide is about. */
    emphasis?: boolean;
    className?: string;
    children?: ReactNode;
}
/** A titled container for one chart or table in the slide's 12-column grid. */
export declare function Panel({ title, unit, callout, morphId, emphasis, className, children, ...grid }: PanelProps): import("react").JSX.Element;
export interface SoWhatProps extends GridPlacement {
    title?: ReactNode;
    children?: ReactNode;
}
/** The "So what" panel: the one conclusion a reader should take from the slide, placed in the grid. */
export declare function SoWhat({ title, children, ...grid }: SoWhatProps): import("react").JSX.Element;
