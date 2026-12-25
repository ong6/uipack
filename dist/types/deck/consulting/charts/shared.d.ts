import type { CSSProperties, ReactNode } from "react";
import { useChartSize } from "../hooks";
export type Format = (value: number) => string;
export declare const defaultFormat: Format;
/** Fixed size for tests or static use; otherwise a chart fills its panel, or outside a deck its column at 16:9. */
export interface ChartSize {
    width?: number;
    height?: number;
}
/** Fill colours by job. Series slots are validated for CVD separation in both themes. */
export declare const fill: {
    accent: string;
    context: string;
    total: string;
    good: string;
    bad: string;
    series: (i: number) => string;
    seriesInk: (i: number) => string;
};
export declare function Frame({ size, label, className, children, }: {
    size: ReturnType<typeof useChartSize>;
    label: string;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare const growStyle: (origin: string, delay?: number) => CSSProperties;
export declare function Text({ x, y, size, anchor, weight, muted, baseline, halo, children, className, }: {
    x: number;
    y: number;
    size?: number;
    anchor?: "start" | "middle" | "end";
    weight?: 600;
    muted?: boolean;
    baseline?: "central" | "auto" | "hanging";
    /** Paint a surface-coloured outline behind the glyphs, so the text stays legible over lines. */
    halo?: boolean;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** Multi-line text, centred on (x, y) vertically; lines are tspans. */
export declare function Lines({ x, y, lines, size, anchor, weight, muted, top, }: {
    x: number;
    y: number;
    lines: string[];
    size?: number;
    anchor?: "start" | "middle" | "end";
    weight?: 600;
    muted?: boolean;
    /** Treat `y` as the top of the first line rather than the block's centre. */
    top?: boolean;
}): import("react").JSX.Element;
