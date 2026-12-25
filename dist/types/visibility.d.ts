type Tell = (seen: boolean) => void;
/**
 * Calls `tell` whenever `el` starts or stops being visible, and once with the state it is found in
 * (never during this call). An element with no box (`display: none`) is not visible, so watching a
 * figure's two drawings also says which one is displayed. Without IntersectionObserver everything
 * counts as visible. Returns the unsubscribe.
 */
export declare function watchSeen(el: Element, tell: Tell): () => void;
export {};
