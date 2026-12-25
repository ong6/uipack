import { type RefObject } from "react";
export interface CanvasZoom {
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
}
/** Native input adapter shared by SVG sizing and real 3D camera zoom. */
export declare function useCanvasGestures(ref: RefObject<HTMLDivElement | null>, open: boolean, zoom: CanvasZoom): {
    step: (factor: number) => void;
    reset: () => void;
};
