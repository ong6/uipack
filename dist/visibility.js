"use client";
// src/visibility.ts
var watched = /* @__PURE__ */ new Map();
var observer;
var seenNow = (w) => w.onScreen === true && document.visibilityState !== "hidden";
var report = (w) => {
  if (w.onScreen === void 0) return;
  for (const tell of [...w.tells]) tell(seenNow(w));
};
var reportAll = () => [...watched.values()].forEach(report);
function start() {
  document.addEventListener("visibilitychange", reportAll);
  return new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const w = watched.get(entry.target);
      if (!w || w.onScreen === entry.isIntersecting) continue;
      w.onScreen = entry.isIntersecting;
      report(w);
    }
  });
}
function watchSeen(el, tell) {
  if (typeof IntersectionObserver === "undefined") {
    let live = true;
    queueMicrotask(() => live && tell(true));
    return () => void (live = false);
  }
  observer ?? (observer = start());
  let w = watched.get(el);
  if (!w) {
    w = { onScreen: void 0, tells: /* @__PURE__ */ new Set() };
    watched.set(el, w);
    observer.observe(el);
  }
  const mine = w;
  mine.tells.add(tell);
  if (mine.onScreen !== void 0) queueMicrotask(() => mine.tells.has(tell) && tell(seenNow(mine)));
  return () => {
    if (!mine.tells.delete(tell) || mine.tells.size) return;
    watched.delete(el);
    if (watched.size) return observer?.unobserve(el);
    observer?.disconnect();
    observer = void 0;
    document.removeEventListener("visibilitychange", reportAll);
  };
}
export {
  watchSeen
};
