"use client";

import { useEffect, useSyncExternalStore } from "react";
import { classes } from "./links";
import { THEME_STORAGE_KEY, type ThemeName, type ThemeOptions } from "./theme";
import { flipTheme, followTheme, shownTheme, subscribeTheme } from "./theme-store";

const onServer = (): ThemeName => "light";

/**
 * The theme on screen, kept up to date whoever changes it. The server and the hydrating render say
 * "light", so the markup always matches; the real theme follows at once. For colours, use the roles
 * or `light-dark()`, which are right from the first frame.
 */
export function useTheme(): ThemeName {
  return useSyncExternalStore(subscribeTheme, shownTheme, onServer);
}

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
export function ThemeToggle({ storageKey = THEME_STORAGE_KEY, ground, className }: ThemeToggleProps) {
  const theme = useTheme();
  const light = ground?.light;
  const dark = ground?.dark;
  const paint = light && dark ? { light, dark } : undefined;
  useEffect(
    () => followTheme(storageKey, light && dark ? { light, dark } : undefined),
    // The two colours, not the object: a caller usually writes it inline.
    [storageKey, light, dark],
  );
  const label = theme === "dark" ? "Use light theme" : "Use dark theme";
  return (
    <button
      type="button"
      className={classes("uipack-themetoggle", className)}
      aria-label={label}
      title={label}
      onClick={() => flipTheme(storageKey, paint)}
    >
      {/* Both icons are drawn, and ui.css paints the one that fits the theme with light-dark(), so the
          server's HTML is right in either theme. */}
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path className="uipack-themetoggle__moon" d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z" />
        <g className="uipack-themetoggle__sun">
          <circle cx="12" cy="12" r="4.25" />
          <path d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25" />
          <path d="M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </g>
      </svg>
    </button>
  );
}
