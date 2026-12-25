import { type RefObject } from "react";
/**
 * Slides the mark under the chosen item in a row (a nav, a set of tabs) from the old one to the new.
 * `active` finds the chosen item inside `row`; `mark` is an absolutely placed element in the same
 * row. The host draws its own mark on the active item until this one is placed (`data-placed`), so
 * the row is complete without JavaScript.
 */
export declare function useGlide(row: RefObject<HTMLElement | null>, mark: RefObject<HTMLElement | null>, active: string, key: unknown): void;
