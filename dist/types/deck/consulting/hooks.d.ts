import { type CSSProperties } from "react";
/**
 * The layout size of a chart's box in canvas pixels. ResizeObserver reports layout sizes, which
 * ignore the stage's scale transform, so a chart draws at canvas resolution in every view.
 * Outside a deck nothing scales the canvas down, so the drawing itself is that much larger than its
 * box. `fixed` sizes skip measuring (tests, static exports); `style` hands them to consulting.css,
 * which sizes the box by them outside a deck.
 */
export declare function useChartSize(fixed?: {
    width?: number;
    height?: number;
}, fallback?: {
    width: number;
    height: number;
}): {
    width: number;
    height: number;
    ref: import("react").RefObject<HTMLDivElement | null>;
    style: CSSProperties;
};
/**
 * Whether a chart's marks are at full size. On the live slide they start collapsed and grow in on
 * the frame after arrival; thumbnails, previews and outgoing copies render grown. Reduced motion is
 * handled in CSS (`data-motion="none"` on the deck turns the growth into a cut).
 */
export declare function useGrown(): boolean;
