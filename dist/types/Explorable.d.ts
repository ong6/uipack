import { type ReactNode } from "react";
import { type FigureProps } from "./Figure";
export interface ExplorableParam {
    /** What the slider changes, in two to four words: "Steps in the chain". */
    label: string;
    min: number;
    max: number;
    /** Default 1. */
    step?: number;
    initial: number;
    /** How a value reads at the slider's ends and to a screen reader. Default: the number. */
    format?: (value: number) => string;
}
export interface ExplorableProps extends Omit<FigureProps, "children" | "narrow" | "footer" | "controls"> {
    param: ExplorableParam;
    /** The wide drawing at a value. Pure: the same value always draws the same picture. */
    render: (value: number) => ReactNode;
    /** The narrow drawing at a value. */
    renderNarrow?: (value: number) => ReactNode;
    /** The result in a few words, beside the slider: "chain succeeds 74%". */
    readout?: (value: number) => string;
    /** Motion controls, for a drawing that also moves on its own. Default false. */
    controls?: boolean;
}
/**
 * A figure with one parameter the reader drags: the drawing is a pure function of the value, and
 * the frame's footer holds the slider and the result. For a rule with a knob (how reliability
 * compounds, how a budget fills), where moving the knob is the explanation.
 */
export declare function Explorable({ param, render, renderNarrow, readout, controls, ...figure }: ExplorableProps): import("react").JSX.Element;
