// src/ui/theme-store.ts
var DARK = "(prefers-color-scheme: dark)";
var isTheme = (value) => value === "light" || value === "dark";
var systemTheme = () => window.matchMedia?.(DARK).matches ? "dark" : "light";
function storedTheme(key) {
  try {
    const value = localStorage.getItem(key);
    return isTheme(value) ? value : void 0;
  } catch {
    return void 0;
  }
}
function shownTheme() {
  const root = document.documentElement;
  for (const value of [root.dataset.theme, root.dataset.uiTheme]) if (isTheme(value)) return value;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  const scheme = getComputedStyle(root).colorScheme ?? "";
  if (!scheme.includes("dark")) return "light";
  return scheme.includes("light") ? systemTheme() : "dark";
}
var listeners = /* @__PURE__ */ new Set();
var tell = () => {
  for (const listener of [...listeners]) listener();
};
var stopWatching;
function subscribeTheme(listener) {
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
    stopWatching = void 0;
  };
}
function withoutTransitions(change) {
  const style = document.createElement("style");
  style.append("*,*::before,*::after{transition:none!important}");
  document.head.append(style);
  change();
  void getComputedStyle(document.body).color;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}
function showTheme(theme, ground) {
  const root = document.documentElement;
  const other = theme === "dark" ? "light" : "dark";
  if (root.dataset.theme !== theme || !root.classList.contains(theme) || root.classList.contains(other) || root.hasAttribute("data-ui-theme") && root.dataset.uiTheme !== theme)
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
function flipTheme(storageKey, ground) {
  const next = shownTheme() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, next);
  } catch {
  }
  document.documentElement.dataset.themeChanged = "";
  showTheme(next, ground);
}
function followTheme(storageKey, ground) {
  const sync = () => showTheme(storedTheme(storageKey) ?? systemTheme(), ground);
  const onStorage = (event) => {
    if (event.key === storageKey || event.key === null) sync();
  };
  const onShow = (event) => {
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
export {
  flipTheme,
  followTheme,
  shownTheme,
  subscribeTheme
};
