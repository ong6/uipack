import type { ReactNode } from "react";
import type { ChartHeadingLevel } from "./SpanChart";
export interface StackZone {
    id: string;
    label: string;
    /** A short phrase after the label, e.g. "built once per model". */
    note?: string;
}
export interface StackLayer {
    id: string;
    label: string;
    /** Zone id; layers of one zone must be consecutive. */
    zone: string;
    /** One line: the constraint this layer lives under. */
    summary: string;
    /** Optional figure at the band's right edge; nothing is drawn without it. */
    metric?: {
        value: string;
        label: string;
    };
    /** Optional: makes the band open to show this text (e.g. a self-test question) and a link to the section. */
    detail?: string;
    /** The article section about this layer: the whole band links to it. */
    href?: string;
}
/** A cross-cutting topic beside the stack, spanning a contiguous range of layers. */
export interface StackRail {
    id: string;
    label: string;
    /** A shorter label for the bracket beside the stack, e.g. "Gateways"; screen readers and the phone list use `label`. */
    short?: string;
    /** Lowest layer id the rail covers. */
    from: string;
    /** Highest layer id the rail covers. */
    to: string;
    summary?: string;
    href?: string;
}
/** A side annotation over a contiguous range of layers (a left column from 1000px, a label above the zone below that). */
export interface StackBracket {
    label: string;
    from: string;
    to: string;
}
export interface LayerStackLabels {
    /** Prefix read before each band's number. */
    layer: string;
    /** Rail range word, e.g. "layers 7–10". */
    layers: string;
    /** Singular of `layers`, for a one-layer range. */
    layerOne: string;
    /** Lead-in of an opened band's detail (only for layers with `detail`). */
    check: string;
    /** Link to the section inside an opened band (only for layers with `detail`). */
    read: string;
    /** Words of a linked band's "↓", shown on hover and focus and read with the band's name. */
    go: string;
    /** Heading of the rail list that replaces the brackets on phones. */
    rails: string;
}
export declare const LAYER_STACK_LABELS: LayerStackLabels;
export interface LayerStackProps {
    /** Unique on the page; prefixes element ids. */
    id: string;
    title?: ReactNode;
    caption?: ReactNode;
    zones: StackZone[];
    /** Bottom to top: the first layer is drawn at the bottom of the stack and numbered 01. */
    layers: StackLayer[];
    rails?: StackRail[];
    brackets?: StackBracket[];
    labels?: Partial<LayerStackLabels>;
    /**
     * Heading level of the title; zone and rail-list headings sit one level
     * below it. Default 3. "none" (or false) renders them as text, each zone a
     * `role="group"` named by its label.
     */
    headingLevel?: ChartHeadingLevel;
}
/** Grid rows: `wide` from 1000px with a bracket column; `compact` below, with bracket labels above zones. */
interface Placed {
    wide: [number, number];
    compact: [number, number];
}
/** Validates the stack and assigns grid rows. Exported for tests. */
export declare function buildLayerStack(props: LayerStackProps): {
    id: string;
    labels: {
        layer: string;
        layers: string;
        layerOne: string;
        check: string;
        read: string;
        go: string;
        rails: string;
    };
    zones: {
        place: Placed;
        box: Placed;
        endRow: Placed;
        layers: {
            layer: StackLayer;
            i: number;
            number: string;
            place: Placed;
        }[];
        brackets: {
            place: Placed;
            bracket: StackBracket;
            lo: number;
            hi: number;
        }[];
        zone: StackZone;
        start: number;
        end: number;
    }[];
    rails: {
        place: Placed;
        rail: StackRail;
        lo: number;
        hi: number;
        span: string;
    }[];
    brackets: number;
};
/**
 * A stacked-layer diagram for walking a stack bottom-up. Each band is a node
 * that links to its section (or opens, when it has `detail`); zones are dashed
 * group boxes; rails are bracket connectors beside the stack, replaced on
 * phones by a list under it. Works as static HTML; `enhanceLayerStack` adds
 * smooth scrolling to the sections.
 */
export declare function LayerStack(props: LayerStackProps): import("react").JSX.Element;
export {};
