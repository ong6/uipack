import { useEffect } from "react";
/** useLayoutEffect in the browser (measure before paint), useEffect on the server (no warning). */
export declare const useIsoLayoutEffect: typeof useEffect;
/**
 * A ref holding the latest `value`, for handlers, timers and loops that outlive the render that made
 * them. Synced in a layout effect, not during render (React may render without committing), so call
 * it before any layout effect of the same component that reads it.
 */
export declare function useLatest<T>(value: T): {
    readonly current: T;
};
/** The one media query every part reads for reduced motion. */
export declare const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** True when the viewer asks for reduced motion right now. False on the server or without matchMedia. */
export declare function prefersReducedMotion(win?: Window | undefined): boolean;
/**
 * Calls `listener` whenever the reduced-motion setting changes; returns the unsubscribe. A no-op on
 * the server or without matchMedia. For code outside React (createSmoothScroll); components use the hook.
 */
export declare function onReducedMotionChange(listener: (reduced: boolean) => void): () => void;
/**
 * True when the viewer asks for reduced motion, and re-renders when that changes. The one
 * subscription every part shares. The server render and hydration say false, so they match; the
 * real value follows straight after.
 */
export declare function usePrefersReducedMotion(): boolean;
/**
 * False in server HTML and while hydrating it, true on the client after that (and from the first
 * render of a client-only mount): for markup that should exist only with JavaScript running, so
 * server HTML stays the plain, final version. No effect and no extra state.
 */
export declare function useHydrated(): boolean;
/**
 * onFocus for a horizontally scrolling row: browsers leave a half-visible item where it is when
 * it takes keyboard focus, so its ring is cut off. This brings the focused item fully into view.
 */
export declare function keepFocusedInView(event: {
    target: EventTarget | null;
}): void;
