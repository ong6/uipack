// src/ui/theme.ts
var THEME_STORAGE_KEY = "uipack-theme";
var source = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
function themeScript({ storageKey = THEME_STORAGE_KEY, ground } = {}) {
  const paint = ground ? `var g=${source({ light: ground.light, dark: ground.dark })},m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",g[t]);` : "";
  return `(function(){var d=document.documentElement,c=d.classList,t;try{t=localStorage.getItem(${source(storageKey)})}catch(e){}if(t!=="light"&&t!=="dark")t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t);if(d.hasAttribute("data-ui-theme"))d.setAttribute("data-ui-theme",t);c.remove("light","dark");c.add(t);${paint}})();`;
}
export {
  THEME_STORAGE_KEY,
  themeScript
};
