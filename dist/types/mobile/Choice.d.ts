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
