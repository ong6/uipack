export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}
export interface ZoomFrame {
    /** Scale at which the target fills the surface in its limiting dimension. */
    Z: number;
    /** The fixed point both layers scale about. */
    fx: number;
    fy: number;
}
import { easeInOutCubic, smoothstep } from "./math";
export { easeInOutCubic, smoothstep };
/**
 * A zoom into `target` is a pure scale about one fixed point F, chosen so the
 * target ends centred and as large as the surface allows. The outer layer
 * scales by Z^p and the inner layer by Z^(p-1) about the same point, so the
 * inner layer stays locked inside the target for the whole flight and the zoom
 * feels even (exponential), not accelerating.
 */
export declare function zoomFrame(target: Rect, width: number, height: number): ZoomFrame | null;
/** Where the target lands in the inner layer's own coordinates: the clip the inner layer opens from. */
export declare function innerClipStart(target: Rect, frame: ZoomFrame, width: number, height: number): {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
/** Map a point through a scale of `s` about (fx, fy). */
export declare const scaleAbout: (x: number, y: number, s: number, fx: number, fy: number) => {
    x: number;
    y: number;
};
export interface ZoomSample {
    offset: number;
    /** Eased progress 0..1 (forward), the exponent of Z. */
    p: number;
    outer: string;
    inner: string;
    clip: string;
    innerOpacity: number;
}
export interface ZoomSampleOptions {
    samples?: number;
    /** Corner radius of the target box in surface pixels; the clip opens from it. Default 6. */
    radius?: number;
}
/** Sampled keyframes for a zoom. `forward` flies in; backwards plays the same path out. */
export declare function zoomSamples(target: Rect, forward: boolean, width: number, height: number, { samples, radius }?: ZoomSampleOptions): ZoomSample[] | null;
