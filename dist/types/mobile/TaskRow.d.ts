import { type ReactNode } from "react";
export interface TaskRowProps {
    title: ReactNode;
    /** A second line: how it stands, then what helps to find it. */
    note?: ReactNode;
    /** A picture or an icon before the words. It only helps to find the row, so a screen reader skips it. */
    lead?: ReactNode;
    /** The row opens this page, and its button does not. */
    href?: string;
    /** The same as a link, for a sheet. */
    onOpen?: () => void;
    done: boolean;
    /** Its button or a slide: `true` does it, `false` takes it back. */
    onDone: (done: boolean) => void;
    /** Names its button. Say what and which: "Water Basil". */
    doLabel: string;
    /** The same once it is done: "Undo watering Basil". */
    undoLabel: string;
    /** The words under the row while it slides. */
    slideText?: readonly [string, string];
    /** In the button before it is done. A tick takes its place. */
    icon?: ReactNode;
    /** It can be done, but nothing asks for it yet: the button is there and stays in the background. */
    quiet?: boolean;
    className?: string;
}
/**
 * A row for the one thing people do every day: its button does it here, with one tap, and so does a slide of the row.
 * Everywhere else it opens its page. Done, it stays where it is and the same button takes it back. Goes in a `List`.
 */
export declare function TaskRow({ title, note, lead, href, onOpen, done, onDone, doLabel, undoLabel, slideText, icon, quiet, className, }: TaskRowProps): import("react").JSX.Element;
export interface TaskButtonProps {
    done: boolean;
    /** `true` does it, `false` takes it back. */
    onDone: (done: boolean) => void;
    /** Its words before and after: "Water", "Undo watering". */
    doText: ReactNode;
    undoText: ReactNode;
    className?: string;
}
/** The same thing on the thing's own page, for the `ActionDock`: the main button, and once it is done a plain one. */
export declare function TaskButton({ done, onDone, doText, undoText, className }: TaskButtonProps): import("react").JSX.Element;
