import { type Format, type ChartSize } from "./shared";
import { type ChartCallout } from "./Annotation";
export interface MatrixAxis {
    label: string;
    domain: [number, number];
    /** Where the quadrants split. Default: the middle of the domain. */
    split?: number;
    format?: Format;
}
export interface MatrixPoint {
    label: string;
    x: number;
    y: number;
    /** Bubble area is proportional to size. */
    size?: number;
    highlight?: boolean;
    /** Which side of the bubble the label sits. Default right. */
    labelAt?: "right" | "left" | "top" | "bottom";
}
export interface Matrix2x2Props extends ChartSize {
    x: MatrixAxis;
    y: MatrixAxis;
    points: readonly MatrixPoint[];
    /** Quadrant names: top-left, top-right, bottom-left, bottom-right. */
    quadrants?: [string, string, string, string];
    /** The quadrant the slide is about, tinted. */
    focus?: "tl" | "tr" | "bl" | "br";
    /** Largest bubble radius in canvas px. */
    maxRadius?: number;
    callout?: ChartCallout & {
        label: string;
    };
    alt?: string;
}
/** A 2×2: labelled axes, quadrant names, sized bubbles and direct labels. */
export declare function Matrix2x2({ x: xa, y: ya, points, quadrants, focus, maxRadius, callout, alt, width, height, }: Matrix2x2Props): import("react").JSX.Element;
