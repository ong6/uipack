/**
 * Text for a label the stylesheet sets in uppercase. Words that uppercase
 * would change (a unit or number such as "32k" or "TB/s", a name such as
 * "GPUs") are wrapped in `keep`, which the stylesheet leaves as written.
 */
export declare function CaseSafe({ text, keep }: {
    text: string;
    keep: string;
}): import("react").JSX.Element;
/** A word whose uppercase form is not the same word: a digit beside letters, or a capital after the first letter beside a lowercase one. */
export declare const mangled: (word: string) => boolean;
