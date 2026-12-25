import { type ReactNode, type RefObject } from "react";
/**
 * Text floor for one drawing. `floor` is in user units: the smallest font size
 * that still renders at `minFont` CSS pixels once the SVG is scaled from its
 * viewBox width to the width it is shown at.
 */
export interface FigureScale {
    floor: number;
    /** User units per CSS pixel at the width the drawing is shown at (0 or absent: not measured). */
    unitsPerPx?: number;
}
export declare const FigureScaleContext: import("react").Context<FigureScale>;
/** Width a figure is assumed to render at before it is measured (the prose breakout on junxiong.dev). */
export declare const DEFAULT_RENDER_WIDTH = 1088;
/** User-unit floor for a drawing `vbWidth` wide shown at `renderWidth` CSS px. */
export declare function fontFloor(vbWidth: number, renderWidth: number, minFont: number): number;
/** Wrap a drawing that is rendered outside a Figure (static export, tests). */
export declare function FigureScaleProvider({ floor, children }: {
    floor: number;
    children: ReactNode;
}): import("react").JSX.Element;
/** Clamp a font size to the enclosing figure's floor. Outside a Figure the size is returned as is. */
export declare function useFontFloor(size: number): number;
/** The touch minimum (docs/system/layout, core rule 4) in CSS px, and the hit height used before a figure is measured, in user units. */
export declare const TOUCH_TARGET_PX = 44;
/**
 * Size in user units of an interactive box's invisible touch target, centred on the box: the box
 * itself, at least 54 units tall, and at least 44 CSS px each way once the drawing is scaled to its
 * rendered width (plus 1px for subpixel rounding). Only the hit area grows; the drawing does not.
 */
export declare function useTouchTarget(w: number, h: number): {
    w: number;
    h: number;
};
/** Widest drawing size a figure waits for before it switches to its narrow drawing (FIGURE_GRID width). */
export declare const NARROW_SWITCH_MAX: number;
/** Border-box width of the canvas, measured by ResizeObserver; 0 until measured or while hidden. */
export declare function useCanvasWidth(ref: RefObject<HTMLDivElement | null>, layoutKey: boolean): number;
