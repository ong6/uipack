import { type ReactNode } from "react";
export interface ChoiceProps<T extends string> {
    /** The question. On screen with `showLabel`, else for a screen reader. */
    label: string;
    showLabel?: boolean;
    /** Nothing is chosen while this is none of the options. */
    value: T | null;
    /** Two to four short options. More are a `PickRow` or a list. */
    options: readonly (readonly [T, string])[];
    /** Every tap, one on the option already chosen included: confirming a guess is an answer too. */
    onPick: (value: T) => void;
    className?: string;
}
/**
 * One of a few, all in view. Equal parts of one row while the words fit, and a row each when they do not.
 * Native radio buttons, so arrow keys and a screen reader work as everywhere.
 */
export declare function Choice<T extends string>({ label, showLabel, value, options, onPick, className }: ChoiceProps<T>): import("react").JSX.Element;
export interface PictureChoiceProps<T extends string> {
    label: string;
    value: T | null;
    /** Each with its name: under the picture with `showWords`, else for a screen reader. */
    options: readonly (readonly [T, string, ReactNode])[];
    onPick: (value: T) => void;
    showWords?: boolean;
    className?: string;
}
/** One of up to a dozen pictures, in as many columns as fit. Native radio buttons too. */
export declare function PictureChoice<T extends string>({ label, value, options, onPick, showWords, className }: PictureChoiceProps<T>): import("react").JSX.Element;
