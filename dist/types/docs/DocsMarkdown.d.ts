import { type ReactNode } from "react";
export interface ExtractedDocsHeading {
    id: string;
    level: number;
    line: number;
    title: string;
}
export interface DocsMarkdownProps {
    source: string;
    /**
     * Levels to add to every Markdown heading, so `#` renders as `h2` with 1. Use it when the host
     * page already has its own `h1`. Clamped to `h6`; anchor ids do not change. Default 0.
     */
    headingOffset?: number;
    /**
     * Fenced blocks the host renders itself, keyed by the fence's language. An unindented fence
     * opening with "```uipack-demo layer-swap wide" calls `blocks["uipack-demo"]` with its id
     * (`layer-swap`), its flags (`["wide"]`) and its body, and the node it returns replaces the code
     * block, outside the prose styles. `wide` lets it span the full content width under
     * `DocsLayout width="wide"`. Return `undefined` to keep the code block. Default: none.
     */
    blocks?: Readonly<Record<string, (block: DocsMarkdownBlock) => ReactNode>>;
    /**
     * Rewrites every link `href` and image `src` after the default sanitising, so a host can point
     * a relative `style.md#roles` at its own route for that file. Default: URLs render as written.
     */
    resolveUrl?: (url: string, kind: "link" | "image") => string;
}
/** A fenced block the host renders itself (`DocsMarkdownProps.blocks`). */
export interface DocsMarkdownBlock {
    /** The fence's language, the key it was registered under ("uipack-demo"). */
    lang: string;
    /** The first word after the language ("layer-swap"); empty when there is none. */
    id: string;
    /** The words after the id ("wide"). */
    flags: string[];
    /** The fence's body: for a demo, what it shows, so the raw file still says so. */
    value: string;
}
export interface ExtractDocsHeadingsOptions {
    /** The same offset passed to `DocsMarkdown`, so `level` is the rendered level. Default 0. */
    headingOffset?: number;
}
export declare function slugifyDocsHeading(value: string): string;
export declare function extractDocsHeadings(source: string, { headingOffset }?: ExtractDocsHeadingsOptions): ExtractedDocsHeading[];
export declare function DocsMarkdown({ source, headingOffset, blocks, resolveUrl }: DocsMarkdownProps): import("react").JSX.Element;
