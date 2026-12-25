// The page's half of the theme parts: reading the theme on screen, changing it, and following the
// system and other tabs. The theme lives on <html>, never in React state, so any number of toggles
// (and any script of the site's own) agree.
import type { ThemeName, ThemeOptions } from "./theme";

const DARK = "(prefers-color-scheme: dark)";
const isTheme = (value: unknown): value is ThemeName => value === "light" || value === "dark";

const systemTheme = (): ThemeName => (window.matchMedia?.(DARK).matches ? "dark" : "light");

function storedTheme(key: string): ThemeName | undefined {
  try {
    const value = localStorage.getItem(key);
    return isTheme(value) ? value : undefined;
  } catch {
    return undefined; // storage is blocked
  }
}

/** The theme on screen: what a theme host on <html> says, else the colour scheme the page's CSS gives it. */
export function shownTheme(): ThemeName {
  const root = document.documentElement;
  for (const value of [root.dataset.theme, root.dataset.uiTheme]) if (isTheme(value)) return value;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  const scheme = getComputedStyle(root).colorScheme ?? "";
  if (!scheme.includes("dark")) return "light";
  return scheme.includes("light") ? systemTheme() : "dark";
}

const listeners = new Set<() => void>();
const tell = () => {
  for (const listener of [...listeners]) listener();
};
let stopWatching: (() => void) | undefined;

/** Calls `listener` whenever the theme on screen may have changed, whoever changed it. */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  if (!stopWatching) {
    const hosts = new MutationObserver(tell);
    hosts.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-ui-theme", "class"] });
    const system = window.matchMedia?.(DARK);
    system?.addEventListener("change", tell);
    stopWatching = () => {
      hosts.disconnect();
      system?.removeEventListener("change", tell);
    };
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    stopWatching?.();
    stopWatching = undefined;
  };
}

/** Every colour changes in the same frame: no transition runs until the new colours have been worked out. */
function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.append("*,*::before,*::after{transition:none!important}");
  document.head.append(style);
  change();
  void getComputedStyle(document.body).color;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

/** Shows a theme: on <html>, on every theme-color meta, then in React. Everything happens before it returns. */
function showTheme(theme: ThemeName, ground: ThemeOptions["ground"]) {
  const root = document.documentElement;
  const other: ThemeName = theme === "dark" ? "light" : "dark";
  if (
    root.dataset.theme !== theme ||
    !root.classList.contains(theme) ||
    root.classList.contains(other) ||
    (root.hasAttribute("data-ui-theme") && root.dataset.uiTheme !== theme)
  )
    withoutTransitions(() => {
      root.dataset.theme = theme;
      if (root.hasAttribute("data-ui-theme")) root.dataset.uiTheme = theme;
      root.classList.remove("light", "dark");
      root.classList.add(theme);
    });
  if (ground)
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", ground[theme]);
  tell();
}

/** Switches to the other theme and stores it as the reader's choice. Synchronous, so a view transition can wrap the click. */
export function flipTheme(storageKey: string, ground: ThemeOptions["ground"]) {
  const next = shownTheme() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, next);
  } catch {
    // storage is blocked: the choice lasts for this page
  }
  // Lets the icon turn after a real change, and never on load.
  document.documentElement.dataset.themeChanged = "";
  showTheme(next, ground);
}

/**
 * Keeps the page on the reader's choice, or on the system's theme while there is none: when the
 * system changes, when another tab stores or clears a choice, and when the browser brings the page
 * back from its cache. Returns the function that stops it.
 */
export function followTheme(storageKey: string, ground: ThemeOptions["ground"]): () => void {
  const sync = () => showTheme(storedTheme(storageKey) ?? systemTheme(), ground);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) sync();
  };
  const onShow = (event: PageTransitionEvent) => {
    if (event.persisted) sync();
  };
  const system = window.matchMedia?.(DARK);
  sync();
  system?.addEventListener("change", sync);
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onShow);
  return () => {
    system?.removeEventListener("change", sync);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onShow);
  };
}
