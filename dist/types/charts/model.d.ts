export type SpanStatusKind = "acquired" | "pending" | "licensed" | "shutdown";
/** One column of the stack. Columns run left (bottom of the stack) to right (top). */
export interface SpanLayer {
    id: string;
    label: string;
    /** Three-letter code for phone widths, e.g. "INF". */
    abbr: string;
    /** One word for mid widths, e.g. "Inference" or "Post-train". Defaults to `abbr`. */
    short?: string;
    /** Zone id; layers of one zone must be consecutive. */
    zone?: string;
}
/** An optional header band across consecutive columns. */
export interface SpanZone {
    id: string;
    label: string;
}
/** A size tier. The consumer assigns items to tiers; the chart displays and filters. */
export interface SpanTier {
    id: string;
    /** Chip text, e.g. "Large". */
    label: string;
    /** What the tier means, shown beside the label, e.g. "$50B+". */
    range?: string;
}
export interface SpanStatus {
    kind: SpanStatusKind;
    /** The counterparty and year, e.g. "Stripe, 2026". Optional for `shutdown`. */
    label?: string;
}
export interface SpanItem {
    id: string;
    name: string;
    /** The layer the item is mainly in. Rows are grouped by it. */
    primary: string;
    /** Other layers the item also covers. */
    also?: string[];
    /** Image URL for the logo tile; missing gives a two-letter monogram. */
    logo?: string;
    /** The item's website. */
    href?: string;
    /** One sentence shown when the row is opened. */
    note?: string;
    /** A deal or shutdown. Any kind but `shutdown` counts as a deal for the Deals filter. */
    status?: SpanStatus;
    /** Short tags shown under the name, e.g. "voice"; explained by `labels.tagLegend`. */
    tags?: string[];
    /** Part of the initial subset. */
    featured?: boolean;
    /** URL backing the placement, linked as "Source" in the opened row. */
    source?: string;
    /** Size tier id, one of the chart's `tiers`. */
    tier?: string;
    /** Sort key within a group, largest first, e.g. valuation in USD billions. */
    value?: number;
    /** Short display text for the size, e.g. "$17.5B". */
    valueLabel?: string;
}
/** Interface text. `{n}`, `{total}` and `{date}` are replaced where noted. */
export interface SpanChartLabels {
    /** First-column header. */
    company: string;
    /** Expand control, `{n}` = all items. */
    showAll: string;
    /** Collapse control, `{n}` = featured items. */
    showFeatured: string;
    /** Line above the list, `{n}` shown of `{total}`. */
    shown: string;
    /** Name of the layer filter and its chip row. */
    layer: string;
    /** The "all" layer chip. */
    allLayers: string;
    /** Name of the size filter and its chip row. */
    size: string;
    /** The "all" size chip. */
    allSizes: string;
    /** The deals toggle: items with a status other than shutdown. */
    deals: string;
    /** Prefix of the active-filter row in the sticky header. */
    showing: string;
    /** Short reset control in the sticky header. */
    clear: string;
    /** Reset control's accessible name, and the empty state's control. */
    clearFilters: string;
    /** Narrow screens: the disclosure holding the key and filters. */
    filtersAndKey: string;
    /** Shown in place of rows when the filters match nothing. */
    empty: string;
    /** Legend and screen-reader name for the primary layer. */
    main: string;
    /** Legend and screen-reader name for the other layers. */
    also: string;
    /** Key: section labels (shown uppercase) and the two bar swatches. */
    keyBars: string;
    keyDeals: string;
    keySize: string;
    keyType: string;
    keyMain: string;
    keyAlso: string;
    /** Key text beside a sample value label, e.g. "market cap or valuation". */
    valueLegend: string;
    /** Key text beside a sample tag, e.g. "model type". */
    tagLegend: string;
    /** Key words inside each badge sample. */
    legendAcquired: string;
    legendPending: string;
    legendLicensed: string;
    legendShutdown: string;
    /** In the column header's corner, where headers carry names: how to filter by layer. */
    layerHint: string;
    /** The same hint on touch screens. */
    layerHintTouch: string;
    /** The search field (shown by enhanceSpanChart). */
    find: string;
    /** Empty search result, `{q}` = the query. */
    noMatch: string;
    /** Clears the search. */
    clearSearch: string;
    /** Footer date line, `{date}`. */
    asOf: string;
    website: string;
    source: string;
    /** Status sentences, `{label}` = the status label. */
    acquired: string;
    pending: string;
    licensed: string;
    shutdown: string;
}
export declare const DEFAULT_LABELS: SpanChartLabels;
export interface SpanChartInput {
    id: string;
    layers: SpanLayer[];
    zones?: SpanZone[];
    items: SpanItem[];
    /** Size tiers, largest first. Adds the size filter. Any number. */
    tiers?: SpanTier[];
    initial?: "featured" | "all";
    groupBy?: "primary" | "none";
    labels?: Partial<SpanChartLabels>;
}
/** A contiguous run of covered columns, inclusive; `main` is the primary column inside it, if any. */
export interface SpanRun {
    start: number;
    end: number;
    main: number | null;
}
export interface SpanRowModel {
    item: SpanItem;
    /** Covered column indices, ascending. */
    columns: number[];
    runs: SpanRun[];
    layerIds: string[];
    /** Main layer first, then the others in column order. */
    layerLabels: string[];
    primaryIndex: number;
    tier: SpanTier | null;
    /** Has a status other than shutdown. */
    deal: boolean;
    monogram: string;
    sentence: string;
    statusText: string | null;
    badge: string | null;
}
/** A filter state: a layer id, a tier id and the deals toggle; null means inactive. */
export interface SpanFilter {
    layer: string | null;
    tier: string | null;
    deals: boolean;
}
export interface SpanGroupModel {
    /** The primary layer, or null when `groupBy` is "none". */
    layer: SpanLayer | null;
    index: number;
    rows: SpanRowModel[];
    featured: number;
    layerIds: string[];
    tierIds: string[];
    hasDeal: boolean;
    /** Combined-filter keys present in this group, only those a rule tests. */
    keys: string[];
}
export interface SpanZoneSpan {
    zone: SpanZone;
    start: number;
    end: number;
}
/** Container widths at which the layout and the column labels change. */
export interface SpanThresholds {
    /** Below this the codes alternate between two lines so neighbours do not touch. */
    stagger: number;
    /** Name column beside the bars from here; stacked rows below. */
    wide: number;
    /** Short labels from here; codes below. */
    short: number;
    /** Full labels at 11px from here. */
    full: number;
    /** Full labels at 12px from here. */
    large: number;
}
export interface SpanChartModel {
    id: string;
    layers: SpanLayer[];
    tiers: SpanTier[];
    zones: SpanZoneSpan[];
    groups: SpanGroupModel[];
    total: number;
    featured: number;
    deals: number;
    /** Rows per tier, in tier order. */
    tierCounts: number[];
    /** Rows that touch each layer, in column order. */
    layerCounts: number[];
    hasToggle: boolean;
    initialAll: boolean;
    labels: SpanChartLabels;
    thresholds: SpanThresholds;
    /** Multi-filter states that need a group rule, and their keys. */
    groupRules: {
        filter: SpanFilter;
        key: string;
    }[];
    /** The smallest filter states that match no rows. */
    emptyStates: SpanFilter[];
    /** Legend samples: a value and a tag from the data, and the badge kinds present. */
    samples: {
        value: string | null;
        tag: string | null;
        badges: SpanStatusKind[];
    };
}
export declare const fill: (template: string, values: Record<string, string | number>) => string;
export declare const filterKey: ({ layer, tier, deals }: SpanFilter) => string;
/**
 * Two letters that tell rows apart: the initials of the first two words or
 * camelCase humps ("OpenRouter" → "OR"), else the first two letters ("Groq" → "Gr").
 */
export declare function monogram(name: string): string;
/** Contiguous runs of sorted column indices. */
export declare function spanRuns(columns: number[], main: number): SpanRun[];
/**
 * The pill's text: the counterparty after a glyph. Pending and licensed read
 * differently by style (a dashed pill, a wave arrow), in the legend and in
 * the screen-reader sentence, so the pill never needs a qualifier.
 */
export declare function statusBadge(status: SpanStatus): string;
export declare function statusSentence(status: SpanStatus, labels: SpanChartLabels): string;
/** Rendered width of `text` at `px`, with `tracking` in em. Single-glyph advances run about 1% over a word's real width (no kerning), which is the margin. */
export declare function textWidth(text: string, px: number, tracking?: number): number;
/** Narrowest width a label needs to fit on at most two lines at `px`; lines break at spaces and after hyphens. */
export declare function twoLineWidth(label: string, px?: number, tracking?: number): number;
/** Column width at which every label fits on two lines with at least `gap` to its neighbour. */
export declare function fullLabelColumn(labels: string[], px?: number, gap?: number, tracking?: number): number;
export declare const NARROW_BELOW = 640;
export declare const ROOMY_FROM = 1000;
/** Name column below and from ROOMY_FROM. */
export declare const NAME_WIDTH: readonly [216, 240];
/** Chart side padding below and from ROOMY_FROM. */
export declare const SIDE_PADDING: readonly [0, 0];
/** Least space between two neighbouring column labels. */
export declare const LABEL_GAP = 8;
/** Width of one layer column at container width `c`. */
export declare function columnWidth(c: number, layers: number, wide: boolean): number;
export declare function spanThresholds(layers: SpanLayer[]): SpanThresholds;
export declare function buildSpanModel(input: SpanChartInput): SpanChartModel;
/** A CSS identifier, escaped like CSS.escape, for ids in selectors. */
export declare const cssIdent: (value: string) => string;
/** A CSS string literal: safe inside a quoted attribute selector and inside <style>. */
export declare const cssString: (value: string) => string;
/** Input ids, shared by the component, its rules and the enhancement. */
export declare const inputId: {
    layer: (chart: string, layer: string) => string;
    layerAll: (chart: string) => string;
    tier: (chart: string, tier: string) => string;
    tierAll: (chart: string) => string;
    deals: (chart: string) => string;
    expand: (chart: string) => string;
};
/**
 * The chart's own rules, keyed by its id.
 *
 * - Choosing layer L marks every label for L (`--sp-sel`), shows its name in
 *   the active-filter row (`--sp-now`), tints its column (`--sp-active`) and
 *   hides rows and groups that do not touch L. Tiers work the same way.
 * - Where filters combine, a group stays only if one row passes them all; a
 *   combination that matches nothing shows the empty state.
 * - The layout switches to a name column beside the bars at `wide`, and the
 *   column labels go from codes to short words to full labels as they fit.
 */
export declare function spanChartCss(model: SpanChartModel): string;
