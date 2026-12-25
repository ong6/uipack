import { type ReactNode } from "react";
import { type CanvasZoom } from "./canvas-gestures";
/** Native modal semantics: focus containment, Escape, and a deliberate return to the opener. */
export declare function CanvasView({ open, onClose, title, children, zoom, theme, uiStyle, restoreFocus, layout, }: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    zoom: CanvasZoom;
    /** The figure's own mode. Omitted, the mode in force where the figure was. */
    theme?: string;
    /** The style of what it shows (data-ui-style), carried into the dialog, which sits in <body>. */
    uiStyle?: string;
    restoreFocus?: () => void;
    /** "figure" centres a drawing that is shorter than the canvas. */
    layout?: "figure";
}): import("react").JSX.Element;
