export type Flow = string | string[];
export interface FigureHover {
    /** Flow name under the pointer, or null. */
    flow: string | null;
    /** Legend kind under the pointer, or null. */
    kind: string | null;
    setFlow: (flow: string | null) => void;
    setKind: (kind: string | null) => void;
}
export declare const FigureHoverContext: import("react").Context<FigureHover>;
export declare function useFigureHover(): FigureHover;
export declare const flowList: (flow?: Flow) => string[];
/**
 * Data attributes for an element that takes part in hover highlighting.
 * `data-state` is "hit" when the element shares the hovered flow or kind,
 * "dim" when something else is hovered, absent when nothing is.
 */
export declare function hoverAttrs(flow: Flow | undefined, kind: string | undefined, hover: FigureHover): Record<string, string>;
/** Ignore touch so a tap does not leave a figure stuck in hover state. */
export declare const isPointer: (e: {
    pointerType?: string;
}) => boolean;
