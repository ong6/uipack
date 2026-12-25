import { type ReactNode } from "react";
import type { LegendItem } from "../Legend";
import type { FigureChrome } from "../context";
import type { IconName } from "../icons";
import type { TokenKind } from "../tokens";
/** One box in a preset spec. */
export interface Item {
    label: string;
    sub?: string;
    icon?: IconName;
    /** One short sentence on what the box does, shown when it is selected. */
    hint?: string;
}
/** Header fields every preset takes. `alt` is required: it is the figure's accessible description. */
export interface FigureMeta {
    number?: string;
    eyebrow?: string;
    title?: string;
    caption?: string;
    alt: string;
    headingLevel?: 2 | 3 | 4 | 5;
    /** Hold the finished resting frame (Figure's `static`). */
    static?: boolean;
    /** Tool chrome (Figure's `chrome`): "full" brings Open canvas back on a quiet web page, e.g. for a hero figure. */
    chrome?: FigureChrome;
}
/** What a preset produces; `Figure`-ready. */
export interface PresetParts {
    wide: ReactNode;
    narrow: ReactNode;
    viewBox: string;
    narrowViewBox: string;
    legend: LegendItem[];
}
/** Props of the element every preset wrapper returns; `renderStatic` reads them. */
export interface PresetFigureProps<S> {
    spec: S;
    parts: (spec: S, id: string) => PresetParts;
    id?: string;
}
/**
 * A preset as a component: the marker and stack ids come from `useId()` unless
 * the caller passes one, so two figures of the same preset on a page never
 * collide.
 */
export declare function PresetFigure<S extends {
    figure: FigureMeta;
}>({ spec, parts, id }: PresetFigureProps<S>): import("react").JSX.Element;
/** Build the element a preset wrapper returns. */
export declare function presetFigure<S extends {
    figure: FigureMeta;
}>(spec: S, parts: (spec: S, id: string) => PresetParts, id?: string): import("react").JSX.Element;
export declare function toFigure(meta: FigureMeta, parts: PresetParts, id?: string): import("react").JSX.Element;
/** Characters that fit in `px` at `size` for the mono or sans face (the same estimate Label uses). */
export declare function fits(px: number, size: number, mono?: boolean): number;
/** Estimated width in px of `text` at `size` (the inverse of `fits`). */
export declare const textPx: (text: string, size: number, mono?: boolean) => number;
/**
 * The narrowest Node width (snapped to the 8px grid, at least `min`) that holds every item's label
 * and mono sub at the given sizes, with Node's 14px padding and 26px icon column.
 */
export declare function nodeWidthFor(items: readonly Item[], { min, size, subSize }: {
    min: number;
    size?: number;
    subSize?: number;
}): number;
/** Truncate with an ellipsis when `text` cannot fit; the full text goes to `hint`. */
export declare function fit(text: string, px: number, size: number, mono?: boolean): {
    text: string;
    hint?: string;
};
/** Split `items` into rows of at most `per`. */
export declare function rows<T>(items: T[], per?: number): T[][];
export interface StackStep extends Item {
    /** Kind of the connector and packet leading INTO this step. */
    kind?: TokenKind;
    /** Draw the packet into this step backwards (a return). */
    back?: boolean;
    flow?: string;
    accent?: boolean;
    dashed?: boolean;
    /** No connector from the step above; sits 8 units under it (a wrapped row of one box). */
    link?: boolean;
}
export declare const NARROW_W = 360;
/** Text width inside a narrow node: 328 minus padding and the icon slot. */
export declare const STACK_TEXT_W: number;
/** Height of a narrow stack of `n` linked steps starting at `y0`. */
export declare function stackHeight(n: number, y0?: number): number;
/** Y of each step, honouring `link: false` rows, and the total height. */
export declare function stackLayout(steps: StackStep[], y0?: number): {
    ys: number[];
    height: number;
};
/** Height of a narrow stack whose steps may include unlinked rows. */
export declare function stackHeightFor(steps: StackStep[], y0?: number): number;
/**
 * The narrow drawing every preset falls back to: one column of boxes with a
 * connector and a packet between each pair. Direction is top to bottom.
 */
export declare function Stack({ steps, id, y0 }: {
    steps: StackStep[];
    id: string;
    y0?: number;
}): import("react").JSX.Element;
export declare const centreY: (y: number, h: number) => number;
