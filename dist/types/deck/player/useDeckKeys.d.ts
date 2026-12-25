import { type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
export interface DeckKeyActions {
    next: () => void;
    prev: () => void;
    first: () => void;
    last: () => void;
    overview: () => void;
    fullscreen: () => void;
    /** Open the speaker view; absent in the speaker view itself. */
    presenter?: () => void;
}
export interface DeckKeyOptions {
    rootRef: RefObject<HTMLElement | null>;
    /** `focus`: keys work while the deck has focus. `global`: anywhere on the page. */
    keyboard: "focus" | "global";
    /** False while a view that owns the keys is open (the overview, the read view). */
    enabled: boolean;
    actions: DeckKeyActions;
}
/** Returns the root's keydown handler, and listens on the window too when the keys are global. */
export declare function useDeckKeys({ rootRef, keyboard, enabled, actions }: DeckKeyOptions): (e: KeyboardEvent | ReactKeyboardEvent) => void;
/** A horizontal touch or pen swipe of 48px or more (and mostly sideways) moves a slide. */
export declare function useSwipe(next: () => void, prev: () => void): {
    onPointerDown: (e: ReactPointerEvent) => void;
    onPointerUp: (e: ReactPointerEvent) => void;
    onPointerCancel: () => void;
};
