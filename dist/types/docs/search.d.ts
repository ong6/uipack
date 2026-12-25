/**
 * Docs search, hand-rolled: a site builds a static index of its pages at build time
 * (`docsSearchEntries` per Markdown page, then `packDocsSearchIndex`), serves it as one JSON file,
 * and `DocsLayout`'s `search` loads it on first open and ranks it with `searchDocs`. No library,
 * no WebAssembly and no inline script, so it runs under a strict Content-Security-Policy.
 */
/** One searchable unit: a page's opening (no heading) or one of its h2/h3 sections. */
export interface DocsSearchEntry {
    /** The page's title, as the sidebar names it. */
    page: string;
    /** The page's address, without a fragment. */
    href: string;
    /** The `DocsSection.id` the page sits in: results are grouped by it, in its hue. */
    section?: string;
    /** The section's heading; empty for the page's opening. */
    heading: string;
    /** The heading's anchor id, for `href#anchor`; empty for the page's opening. */
    anchor: string;
    /** The section's text, as plain words (no Markdown syntax, no code blocks); in a packed index, its opening only. */
    text: string;
    /** In a packed index: the other words of the section past `text`, once each, matched but never shown. */
    terms?: string;
}
/**
 * The index file: each page once, then its entries as `[page index, heading, anchor, opening,
 * terms]`: the section's first words for the result's snippet, then every other word it uses,
 * once, for matching. About a third the size of the full text.
 */
export interface DocsSearchIndexFile {
    v: 1;
    pages: {
        t: string;
        h: string;
        s?: string;
    }[];
    entries: [number, string, string, string, string][];
}
/** A ranked result: the entry, its score and a snippet of its text around the first match. */
export interface DocsSearchResult {
    entry: DocsSearchEntry;
    score: number;
    snippet: string;
}
/**
 * A Markdown page as search entries: the text before its first h2 (title and lead) as the page's
 * opening, then one entry per h2 and h3 with the text up to the next of either. Code fences and
 * frontmatter are left out; generated tables stay (their cells are content). Anchor ids are the
 * ones DocsMarkdown renders (`extractDocsHeadings`), so a result lands on its heading.
 */
export declare function docsSearchEntries(markdown: string, page: {
    title: string;
    href: string;
    section?: string;
}): DocsSearchEntry[];
/**
 * Entries as the compact index file a site serves: pages listed once, each entry's text cut to its
 * opening (`opening` characters, at a word) and the rest kept as its distinct words of three or
 * more letters that the opening and heading do not already hold.
 */
export declare function packDocsSearchIndex(entries: readonly DocsSearchEntry[], { opening }?: {
    opening?: number | undefined;
}): DocsSearchIndexFile;
/** The entries of an index file. */
export declare function unpackDocsSearchIndex(file: DocsSearchIndexFile): DocsSearchEntry[];
/**
 * The entries that match every word of `query` (a word matches the start of a word, or inside one
 * from three letters), best first. A word in the page title counts most, then in a heading, then
 * in the text; whole words beat prefixes, and the whole query as a phrase adds to each. One result
 * per page and heading. An empty query has no results.
 */
export declare function searchDocs(entries: readonly DocsSearchEntry[], query: string, limit?: number): DocsSearchResult[];
/** Groups results by section, in the order of each section's best result. */
export declare function groupDocsResults(results: readonly DocsSearchResult[]): {
    section: string;
    items: DocsSearchResult[];
}[];
