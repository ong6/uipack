import { type MouseEvent, type PointerEvent } from "react";
/** Where letting go acts, in px. */
export declare const ARMED = 96;
/**
 * Refs for an `<li>` and the surface in it that slides, and handlers for the `<li>`. It slides the way the language reads, writes how far to
 * `--uipack-pull` (0 to 1, where 1 acts) and sets `data-pulled` and `data-armed` on the `<li>`.
 */
export declare function useSwipe(act: () => void): {
    row: import("react").RefObject<HTMLLIElement | null>;
    surface: import("react").RefObject<HTMLDivElement | null>;
    on: {
        onPointerDown: (e: PointerEvent<HTMLLIElement>) => void;
        onPointerMove: (e: PointerEvent<HTMLLIElement>) => void;
        onPointerUp: (e: PointerEvent<HTMLLIElement>) => void;
        onPointerCancel: (e: PointerEvent<HTMLLIElement>) => void;
        onClickCapture: (e: MouseEvent<HTMLLIElement>) => void;
    };
};
