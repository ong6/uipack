// The server's half of the theme parts: nothing here touches the page, so a server component can call it.

export type ThemeName = "light" | "dark";

/** Where a reader's choice is stored unless a site names its own key. */
export const THEME_STORAGE_KEY = "uipack-theme";

export interface ThemeOptions {
  /** The localStorage key of the reader's choice. A site that already stores one passes its key. Default `uipack-theme`. */
  storageKey?: string;
  /** The page's ground in each theme, written to every `<meta name="theme-color">`, so a phone's address bar matches. */
  ground?: Record<ThemeName, string>;
}

/** A value as JavaScript source that is safe inside a `<script>` element. */
const source = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/**
 * An inline script for `<head>`, before any stylesheet. It sets `data-theme` and `.dark`/`.light` on
 * `<html>` before the first paint: the reader's stored choice, else what the system asks for. Give it
 * the same options as `ThemeToggle`. React did not render the attributes, so `<html>` needs
 * `suppressHydrationWarning`.
 */
export function themeScript({ storageKey = THEME_STORAGE_KEY, ground }: ThemeOptions = {}): string {
  const paint = ground
    ? `var g=${source({ light: ground.light, dark: ground.dark })},m=document.querySelectorAll('meta[name="theme-color"]');` +
      `for(var i=0;i<m.length;i++)m[i].setAttribute("content",g[t]);`
    : "";
  // Both `data-theme` and `.dark`/`.light` are always set so UiPack, Tailwind `dark:` and shadcn/ui
  // agree out of the box; `data-ui-theme` is kept in step where the page already uses it.
  return (
    `(function(){var d=document.documentElement,c=d.classList,t;` +
    `try{t=localStorage.getItem(${source(storageKey)})}catch(e){}` +
    `if(t!=="light"&&t!=="dark")t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";` +
    `d.setAttribute("data-theme",t);` +
    `if(d.hasAttribute("data-ui-theme"))d.setAttribute("data-ui-theme",t);` +
    `c.remove("light","dark");c.add(t);` +
    `${paint}})();`
  );
}
