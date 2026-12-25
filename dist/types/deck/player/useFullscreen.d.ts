import { type RefObject } from "react";
export declare function useFullscreen(rootRef: RefObject<HTMLElement | null>): {
    available: boolean;
    fullscreen: boolean;
    toggle: () => void;
};
