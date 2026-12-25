import { CopyButton } from "./client";
import { classes } from "./links";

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
export function CodeBlock({ code, lang, title, html, copy = true, className }: CodeBlockProps) {
  const name = title ?? lang;
  const text = code.replace(/\n$/, "");
  const scroller = {
    className: "uipack-code__scroll",
    tabIndex: 0,
    role: "group",
    "aria-label": name ? `Code: ${name}` : "Code",
  } as const;
  return (
    <div className={classes("uipack-code", className)} data-lang={lang}>
      {name || copy ? (
        <div className="uipack-code__head">
          <span className="uipack-code__name">{name}</span>
          {copy ? <CopyButton text={text} /> : null}
        </div>
      ) : null}
      {html?.trimStart().startsWith("<pre") ? (
        <div {...scroller} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div {...scroller}>
          <pre>{html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{text}</code>}</pre>
        </div>
      )}
    </div>
  );
}
