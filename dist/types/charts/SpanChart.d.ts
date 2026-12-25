import type { ReactNode } from "react";
import { type SpanChartInput, type SpanChartLabels } from "./model";
/** A heading level, or "none"/false to render titles and group labels as plain text with group roles. */
export type ChartHeadingLevel = 2 | 3 | 4 | 5 | "none" | false;
export interface SpanChartProps extends SpanChartInput {
    /** Unique on the page, no spaces. Prefixes the input ids and keys the chart's own rules. */
    id: string;
    title?: ReactNode;
    caption?: ReactNode;
    /** Date the placements were checked, shown in the footer, e.g. "2026-10". */
    asOf?: string;
    /** "featured" (the default when any item is featured) or "all". */
    initial?: "featured" | "all";
    /** "primary" groups rows under their main layer in column order; "none" is one list. */
    groupBy?: "primary" | "none";
    labels?: Partial<SpanChartLabels>;
    /**
     * Heading level of the title; group headings sit one level below it.
     * Default 3. "none" (or false) renders them as text, with each group a
     * `role="group"` named by its label, for charts placed before the page's
     * first heading.
     */
    headingLevel?: ChartHeadingLevel;
}
/**
 * A sideways bar chart that places items on the ordered layers of a stack.
 * Every behaviour (expand, layer, size and deals filters, row detail) is
 * native form state and CSS, so `renderToStaticMarkup` output works without
 * JavaScript. `enhanceSpanChart` optionally adds repeat-to-clear, Escape,
 * live counts, scroll restoration and find-in-page for hidden rows.
 */
export declare function SpanChart(props: SpanChartProps): import("react").JSX.Element;
