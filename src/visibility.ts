// Whether something can be seen right now: on screen, in a tab that is showing. One IntersectionObserver
// and one visibilitychange listener serve every figure on the page, however many there are.

type Tell = (seen: boolean) => void;
interface Watch {
  /** Undefined until the observer's first report. */
  onScreen: boolean | undefined;
  tells: Set<Tell>;
}

const watched = new Map<Element, Watch>();
let observer: IntersectionObserver | undefined;

const seenNow = (w: Watch) => w.onScreen === true && document.visibilityState !== "hidden";
const report = (w: Watch) => {
  if (w.onScreen === undefined) return;
  for (const tell of [...w.tells]) tell(seenNow(w));
};
const reportAll = () => [...watched.values()].forEach(report);

function start(): IntersectionObserver {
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

/**
 * Calls `tell` whenever `el` starts or stops being visible, and once with the state it is found in
 * (never during this call). An element with no box (`display: none`) is not visible, so watching a
 * figure's two drawings also says which one is displayed. Without IntersectionObserver everything
 * counts as visible. Returns the unsubscribe.
 */
export function watchSeen(el: Element, tell: Tell): () => void {
  if (typeof IntersectionObserver === "undefined") {
    let live = true;
    queueMicrotask(() => live && tell(true));
    return () => void (live = false);
  }
  observer ??= start();
  let w = watched.get(el);
  if (!w) {
    w = { onScreen: undefined, tells: new Set() };
    watched.set(el, w);
    observer.observe(el);
  }
  const mine = w;
  mine.tells.add(tell);
  // Already reported to someone else: the observer will not repeat it for a second watcher.
  if (mine.onScreen !== undefined) queueMicrotask(() => mine.tells.has(tell) && tell(seenNow(mine)));
  return () => {
    if (!mine.tells.delete(tell) || mine.tells.size) return;
    watched.delete(el);
    if (watched.size) return observer?.unobserve(el);
    observer?.disconnect();
    observer = undefined;
    document.removeEventListener("visibilitychange", reportAll);
  };
}
