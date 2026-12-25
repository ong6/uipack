export interface CodeBlockProps {
    code: string;
    /** Printed in the head when there is no title, and set as `data-lang`. */
    lang?: string;
    /** A file name or a few words. */
    title?: string;
    /**
     * The same code, already highlighted: the lines alone, or a whole `<pre>` as Shiki returns it.
     * It is inserted as it is, so it must come from your own build and never from a visitor.
     */
    html?: string;
    /** The copy button. Default true. */
    copy?: boolean;
    className?: string;
}
/** Code in a ruled frame, with its name and a copy button. Long lines scroll inside it, by keyboard too. */
export declare function CodeBlock({ code, lang, title, html, copy, className }: CodeBlockProps): import("react").JSX.Element;
