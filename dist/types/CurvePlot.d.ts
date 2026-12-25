export type CurvePoint = [number, number];
export interface CurveNote {
    /** Where on the curve, 0..1 along the x axis. */
    at: number;
    label: string;
    /** Height of the pin's stem above the point. Default 24. */
    dy?: number;
    /** Negative puts the label left of the stem (it also flips by itself at the plot's right edge). */
    dx?: number;
    /** The figure's one highlighted point: an accent dot and accent text. */
    accent?: boolean;
}
export interface CurveMeasure {
    /** Where, 0..1 along the x axis. */
    at: number;
    label: string;
}
export interface CurvePlotProps {
    /** Plot box: the axes' origin is its bottom-left corner. */
    x: number;
    y: number;
    w: number;
    h: number;
    /** Data in 0..1 on both axes, x increasing. Drawn as a smooth curve through every point. */
    points: CurvePoint[];
    xTitle?: string;
    yTitle?: string;
    /** Labels under the two ends of the x axis, e.g. ["None", "All"]. */
    xEnds?: [string, string];
    notes?: CurveNote[];
    measure?: CurveMeasure;
    size?: number;
}
/**
 * Monotone cubic (Fritsch–Carlson) through the points as cubic Bézier
 * segments: it never overshoots a plateau or dips past a level stretch, so a
 * flat run stays flat.
 */
export declare function curveSegments(pts: CurvePoint[]): [CurvePoint, CurvePoint, CurvePoint, CurvePoint][];
/** The curve's y (0..1) at x (0..1). The control points sit at thirds, so x is linear in t. */
export declare function curveAt(pts: CurvePoint[], x: number): number;
export declare function CurvePlot({ x, y, w, h, points, xTitle, yTitle, xEnds, notes, measure, size: size0 }: CurvePlotProps): import("react").JSX.Element;
