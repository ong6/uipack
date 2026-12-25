import { type RefObject } from "react";
/**
 * A very short crossfade when what an element says changes with `key`. The new words take their place
 * at once and the old ones fade over them, so nothing waits and nothing shifts. The element's parent
 * must be positioned and should reserve the height. Changes that come faster than the fade show at
 * once, so running a pointer over a figure stays sharp.
 */
export declare function useSwapFade(ref: RefObject<HTMLElement | null>, key: unknown, duration?: number): void;
