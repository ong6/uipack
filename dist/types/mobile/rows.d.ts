import { type ReactNode } from "react";
export interface ListProps {
    children: ReactNode;
    /** A heading above it, for one group of several. */
    title?: ReactNode;
    /** Names the list for a screen reader, when no heading above it does. */
    label?: string;
    className?: string;
}
/** Rows from edge to edge with a hairline between them. Holds the rows below, or any `<li>`. */
export declare function List({ children, title, label, className }: ListProps): import("react").JSX.Element;
interface RowText {
    title: ReactNode;
    /** A second line, in smaller type. */
    note?: ReactNode;
    /** A picture or an icon before the words. */
    lead?: ReactNode;
}
export interface RowProps extends RowText {
    /** What it stands at, at the end of the row. */
    value?: ReactNode;
    /** Opens a page or a sheet: the row ends in a chevron. */
    onOpen?: () => void;
    /** The same as a link. */
    href?: string;
    /** Does something here and now: no chevron. */
    onAct?: () => void;
    /** Its words turn to the warning colour. For what deletes. */
    danger?: boolean;
    disabled?: boolean;
    className?: string;
}
/** One line of a list. With nothing to do it is plain text. */
export declare function Row({ value, onOpen, href, onAct, danger, disabled, className, ...text }: RowProps): import("react").JSX.Element;
export interface PickRowProps<T extends string> extends RowText {
    value: T;
    options: readonly (readonly [T, string])[];
    onChange: (value: T) => void;
    className?: string;
}
/** A row whose value is chosen from the phone's own list. */
export declare function PickRow<T extends string>({ value, options, onChange, className, ...text }: PickRowProps<T>): import("react").JSX.Element;
export interface SwitchRowProps extends RowText {
    /** Leave it out inside a form, and give `name` and `defaultChecked`. */
    checked?: boolean;
    defaultChecked?: boolean;
    name?: string;
    onChange?: (on: boolean) => void;
    className?: string;
}
/** A row that is on or off, at once. */
export declare function SwitchRow({ checked, defaultChecked, name, onChange, className, ...text }: SwitchRowProps): import("react").JSX.Element;
export interface StepRowProps extends RowText {
    /** What is counted, for a screen reader: "Players". */
    label: string;
    value: number;
    min: number;
    max: number;
    /** How much one tap changes it. For a number that is far away, give a field instead. */
    step?: number;
    onChange: (value: number) => void;
    /** The names of its two buttons, for a screen reader. */
    fewer?: string;
    more?: string;
    className?: string;
}
/** A row with a small whole number. A tap is one up or down, and a button held down goes on. */
export declare function StepRow({ label, value, min, max, step, onChange, fewer, more, className, ...text }: StepRowProps): import("react").JSX.Element;
export interface AnswerProps {
    children: ReactNode;
    /** The line that explains it. */
    note?: ReactNode;
    className?: string;
}
/** What the page has to say, first and largest: "2 to water", with the reason under it. */
export declare function Answer({ children, note, className }: AnswerProps): import("react").JSX.Element;
export interface LargeTitleProps extends AnswerProps {
    /** Whose page it is, small above the large words, when the bar's title is a name and the large words are how it stands. */
    over?: ReactNode;
}
/**
 * The page's largest words, which hand over to the bar: `AppBar` is clear and holds its title back until these have
 * scrolled under it. The bar's title is the page's `h1`, so what it says as well is not said twice to a screen reader.
 */
export declare function LargeTitle({ children, note, over, className }: LargeTitleProps): import("react").JSX.Element;
export interface FactsProps {
    /** What it is, and what it is here: `["Room", "Kitchen"]`. */
    items: readonly (readonly [ReactNode, ReactNode])[];
    className?: string;
}
/** A few things to read and not to press, so they do not look like rows. */
export declare function Facts({ items, className }: FactsProps): import("react").JSX.Element;
export {};
