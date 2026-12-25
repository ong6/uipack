export type ThemeName = "light" | "dark";
/** Where a reader's choice is stored unless a site names its own key. */
export declare const THEME_STORAGE_KEY = "uipack-theme";
export interface ThemeOptions {
    /** The localStorage key of the reader's choice. A site that already stores one passes its key. Default `uipack-theme`. */
    storageKey?: string;
    /** The page's ground in each theme, written to every `<meta name="theme-color">`, so a phone's address bar matches. */
    ground?: Record<ThemeName, string>;
}
/**
 * An inline script for `<head>`, before any stylesheet. It sets `data-theme` and `.dark`/`.light` on
 * `<html>` before the first paint: the reader's stored choice, else what the system asks for. Give it
 * the same options as `ThemeToggle`. React did not render the attributes, so `<html>` needs
 * `suppressHydrationWarning`.
 */
export declare function themeScript({ storageKey, ground }?: ThemeOptions): string;
