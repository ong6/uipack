import { type ThemeName, type ThemeOptions } from "./theme";
/**
 * The theme on screen, kept up to date whoever changes it. The server and the hydrating render say
 * "light", so the markup always matches; the real theme follows at once. For colours, use the roles
 * or `light-dark()`, which are right from the first frame.
 */
export declare function useTheme(): ThemeName;
export interface ThemeToggleProps extends ThemeOptions {
    className?: string;
}
/**
 * The light and dark switch. It stores the reader's choice; while there is none, the page follows the
 * system, live. A choice made in another tab arrives here too. Put `themeScript`, with the same
 * options, in `<head>`, so the first frame is already right.
 *
 * The change happens inside the click, so a page can hold the click and replay it in a view transition.
 */
export declare function ThemeToggle({ storageKey, ground, className }: ThemeToggleProps): import("react").JSX.Element;
