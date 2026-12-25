export declare function enhanceSpanChart(root: HTMLElement): () => void;
/**
 * Optional enhancement for a rendered LayerStack. Without it every band and
 * rail is a plain in-page link; with it, following one scrolls smoothly to the
 * section (instantly under reduced motion, where the plain link is left
 * alone), records the hash and moves focus there so Tab continues from the
 * section. Returns a cleanup function.
 */
export declare function enhanceLayerStack(root: HTMLElement): () => void;
