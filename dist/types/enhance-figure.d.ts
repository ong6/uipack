/** The wrapper class theme.css reads: put it on the element whose child is the inlined `<svg>`. */
export declare const STATIC_FIGURE_CLASS = "uipack-static";
export interface EnhanceFigureOptions {
    /** Play the scroll-in entrance. Default: unless the page turned entrances off. */
    entrance?: boolean;
}
/**
 * Bring drawings made with `uipack/static` to life on a page that inlines them. `root` holds one
 * figure's drawings (light, dark, wide, narrow), each inside a `.uipack-static` element. Adds what a
 * live `Figure` has: hovering a box traces its connectors to the boxes they reach (and, in a drawing
 * of several flows, its own first one), packets rest while the drawing is out of sight, and a figure
 * not yet in view at load plays the entrance once. The hover looks themselves are CSS
 * (`uipack/theme.css`). Returns a cleanup.
 */
export declare function enhanceFigure(root: HTMLElement, { entrance }?: EnhanceFigureOptions): () => void;
