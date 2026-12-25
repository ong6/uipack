import { type RefObject } from "react";
export interface FlipOptions {
    /** What moves, inside the container. Each needs a stable `data-flip` id. Default `[data-flip]`. */
    selector?: string;
    /** In ms. Default `playTiming.slow`. */
    duration?: number;
    /** Each item leaves this long after the one before it, in ms, all within 240. Default 0. */
    stagger?: number;
    /** Most items that move at once; the rest take their new places at once. Default 60. */
    limit?: number;
}
/**
 * Moves items from where they were to where they are when `key` changes: a sorted table, a filtered
 * list, a ranking. Items that were not there fade in. Only transform and opacity animate, a change
 * mid-flight carries on from where each item is, and items off screen are left alone. An item on its
 * way has `data-flying="up"` or `"down"`, so a host can give it a ground and put it over the rest.
 */
export declare function useFlip(container: RefObject<HTMLElement | null>, key: unknown, options?: FlipOptions): void;
