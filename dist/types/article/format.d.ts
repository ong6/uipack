/**
 * "2026-08-30" → "30 Aug 2026": day, short month, year, read as a calendar
 * date (no time zone), the way the notes site prints dates. Anything that is
 * not a valid ISO date is returned unchanged.
 */
export declare function formatNoteDate(date: string): string;
/**
 * The host name an absolute http(s) link points to, without "www.":
 * "https://www.anthropic.com/engineering/x" → "anthropic.com". Relative,
 * hash, mailto and malformed links have no domain (undefined).
 */
export declare function linkDomain(href: string): string | undefined;
/** 8 → "08"; strings pass through ("8a" stays "8a"). */
export declare const layerIndex: (index: number | string) => string;
/** Joins class names, skipping empty ones. */
export declare const cx: (...names: (string | false | null | undefined)[]) => string;
export declare const fail: (part: string, message: string) => never;
