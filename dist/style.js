// src/style.ts
var uiStyles = [
  {
    id: "technical",
    name: "Technical",
    summary: "Diagram-led blueprint: Prussian-blue ink, one amber, square hairlines, a faint drafting grid.",
    fonts: [
      "ibm-plex-sans-latin-400-normal.woff2",
      "ibm-plex-sans-latin-500-normal.woff2",
      "ibm-plex-sans-latin-600-normal.woff2",
      "ibm-plex-sans-latin-700-normal.woff2",
      "ibm-plex-mono-latin-400-normal.woff2",
      "ibm-plex-mono-latin-500-normal.woff2",
      "ibm-plex-mono-latin-600-normal.woff2"
    ],
    preload: ["ibm-plex-sans-latin-700-normal.woff2"],
    prefers: ["hero", "how", "demo", "proof", "faq", "pricing"],
    layout: { hero: "figure", align: "start", steps: "rows" }
  },
  {
    id: "motion",
    name: "Motion",
    summary: "A talk deck that moves: warm grey paper, heavy tight headlines, one vermilion-orange accent, mono kickers, lifted cards.",
    fonts: [
      "instrument-sans-latin-400-normal.woff2",
      "instrument-sans-latin-500-normal.woff2",
      "instrument-sans-latin-700-normal.woff2",
      "jetbrains-mono-latin-400-normal.woff2",
      "jetbrains-mono-latin-500-normal.woff2",
      "jetbrains-mono-latin-600-normal.woff2"
    ],
    preload: ["instrument-sans-latin-700-normal.woff2"],
    prefers: ["hero", "proof", "how", "demo", "faq", "pricing"],
    layout: { hero: "demo", align: "start", steps: "cards" }
  }
];
var sharedSectionOrder = ["hero", "how", "mechanism", "proof", "faq", "pricing"];
function sectionOrder(style, available, layout = "shared") {
  if (layout === "shared") return [...available];
  const wanted = uiStyles.find((s) => s.id === style).prefers.filter((id) => available.includes(id));
  return [...wanted, ...available.filter((id) => !wanted.includes(id))];
}
var isUiStyle = (value) => uiStyles.some((s) => s.id === value);
var styleMap = (aliases = {}) => {
  const map = { ...aliases };
  for (const s of uiStyles) map[s.id] = s.id;
  return map;
};
function styleBootScript({
  param = "style",
  themeParam = "theme",
  storageKey = "uipack-style",
  themeStorageKey = "uipack-theme",
  fallback = "technical",
  aliases = {},
  persist = false
} = {}) {
  const map = styleMap(aliases);
  const j = JSON.stringify;
  const stored = persist ? `g(L.getItem(${j(storageKey)}))||` : "";
  return `(function(){try{var q=new URLSearchParams(location.search),d=document.documentElement,m=${j(map)},L=localStorage,g=function(k){return k&&Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},s=g(q.get(${j(param)}))||${stored}${j(fallback)};d.setAttribute("data-ui-style",s);var t=q.get(${j(themeParam)});if(t==="system"){L.removeItem(${j(themeStorageKey)});t=null}if(t!=="light"&&t!=="dark")t=L.getItem(${j(themeStorageKey)});if(t==="light"||t==="dark"){d.setAttribute("data-theme",t);d.setAttribute("data-ui-theme",t)}else d.setAttribute("data-ui-theme","system")}catch(e){}})();`;
}
function styleBootPlugin(options = {}) {
  const tag = `<script>${styleBootScript(options)}</script>`;
  return {
    name: "uipack-style-boot",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.includes("<!--uipack-boot-->") ? html.replace("<!--uipack-boot-->", tag) : html.replace(/<head(\s[^>]*)?>/i, (head) => `${head}
    ${tag}`)
    }
  };
}
function readStyle({ param = "style", fallback = "technical", aliases = {} } = {}) {
  const map = styleMap(aliases);
  const pick = (k) => k && Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
  if (typeof document !== "undefined") {
    const set = pick(document.documentElement.getAttribute("data-ui-style"));
    if (set) return set;
  }
  const search = typeof location !== "undefined" ? location.search : "";
  return pick(new URLSearchParams(search).get(param)) ?? fallback;
}
export {
  isUiStyle,
  readStyle,
  sectionOrder,
  sharedSectionOrder,
  styleBootPlugin,
  styleBootScript,
  uiStyles
};
