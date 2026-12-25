import type { ThemeName, ThemeOptions } from "./theme";
/** The theme on screen: what a theme host on <html> says, else the colour scheme the page's CSS gives it. */
export declare function shownTheme(): ThemeName;
/** Calls `listener` whenever the theme on screen may have changed, whoever changed it. */
export declare function subscribeTheme(listener: () => void): () => void;
/** Switches to the other theme and stores it as the reader's choice. Synchronous, so a view transition can wrap the click. */
export declare function flipTheme(storageKey: string, ground: ThemeOptions["ground"]): void;
/**
 * Keeps the page on the reader's choice, or on the system's theme while there is none: when the
 * system changes, when another tab stores or clears a choice, and when the browser brings the page
 * back from its cache. Returns the function that stops it.
 */
export declare function followTheme(storageKey: string, ground: ThemeOptions["ground"]): () => void;
