var REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function prefersReducedMotion(win = typeof window > "u" ? void 0 : window) {
  return typeof win?.matchMedia == "function" && win.matchMedia(REDUCED_MOTION_QUERY).matches;
}
export {
  prefersReducedMotion
};
