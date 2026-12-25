"use client";
// src/deck/kinetic.tsx
import { useEffect, useMemo, useRef } from "react";
import { useIsoLayoutEffect } from "../env.js";
import { useDeckSlide } from "./parts.js";
import { deckMotion } from "./transitions.js";
import { SOLIDS, poseAt, project, scatter } from "./polyhedra.js";
import { jsx, jsxs } from "react/jsx-runtime";
function useLive() {
  const { active, thumbnail, reducedMotion } = useDeckSlide();
  return active && !thumbnail && !reducedMotion;
}
var decimalsOf = (n) => {
  const s = String(n);
  const dot = s.indexOf(".");
  return dot < 0 ? 0 : s.length - dot - 1;
};
var easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);
function CountUp({ value, from = 0, prefix = "", suffix = "", format, step, className }) {
  const live = useLive();
  const { step: reached } = useDeckSlide();
  const started = live && (step === void 0 || reached >= step);
  const fmt = useMemo(() => {
    if (format) return format;
    const nf = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimalsOf(value),
      maximumFractionDigits: decimalsOf(value)
    });
    return (n) => nf.format(n);
  }, [format, value]);
  const final = `${prefix}${fmt(value)}${suffix}`;
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !started) return;
    const begin = performance.now() + deckMotion.handoff;
    let raf = 0;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / deckMotion.count));
      const n = from + (value - from) * easeOutQuint(t);
      el.dataset.value = t >= 1 ? final : `${prefix}${fmt(decimalsOf(value) ? n : Math.round(n))}${suffix}`;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    el.dataset.value = `${prefix}${fmt(from)}${suffix}`;
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, from, value, prefix, suffix, fmt, final]);
  const cls = ["uipack-deck-count", className].filter(Boolean).join(" ");
  if (!started) return /* @__PURE__ */ jsx("span", { className: cls, children: final });
  return /* @__PURE__ */ jsxs("span", { className: cls, children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-deck-sr", children: final }),
    /* @__PURE__ */ jsx("span", { className: "uipack-deck-count__hold", "aria-hidden": "true", "data-value": final }),
    /* @__PURE__ */ jsx("span", { ref, className: "uipack-deck-count__run", "aria-hidden": "true", "data-value": final })
  ] });
}
function LetterReveal({ children, as: Tag = "span", step, className }) {
  const live = useLive();
  const { step: reached } = useDeckSlide();
  const moving = live && (step === void 0 || reached >= step);
  const hidden = live && step !== void 0 && reached < step;
  const words = children.split(/(\s+)/);
  const letters = children.replace(/\s+/g, "").length;
  const stagger = Math.min(28, 480 / Math.max(1, letters));
  let i = 0;
  const cls = ["uipack-deck-reveal", className].filter(Boolean).join(" ");
  if (!moving && !hidden) return /* @__PURE__ */ jsx(Tag, { className: cls, children });
  return /* @__PURE__ */ jsxs(Tag, { className: cls, "data-reveal": moving ? "" : hidden ? "hidden" : void 0, children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-deck-sr", children }),
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: words.map(
      (w, wi) => /^\s+$/.test(w) ? w : /* @__PURE__ */ jsx("span", { className: "uipack-deck-reveal__word", children: Array.from(w, (ch) => /* @__PURE__ */ jsx(
        "span",
        {
          className: "uipack-deck-reveal__char",
          style: { animationDelay: `${(deckMotion.handoff + i++ * stagger).toFixed(0)}ms` },
          "data-char": ch
        },
        i
      )) }, wi)
    ) })
  ] });
}
function Polyhedra({ count = 9, seed = 1, solids }) {
  const live = useLive();
  const specs = useMemo(() => solids ?? scatter(count, seed), [solids, count, seed]);
  const svgRef = useRef(null);
  const still = useMemo(() => specs.map((s, i) => draw(s, i, 0)), [specs]);
  useIsoLayoutEffect(() => {
    const svg = svgRef.current;
    if (!live || !svg) return;
    const groups = Array.from(svg.querySelectorAll(":scope > g"));
    const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
    let visible = true;
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    }) : null;
    io?.observe(svg);
    let raf = 0;
    let frame = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible || coarse && frame++ % 2) return;
      const t = now / 1e3;
      specs.forEach((s, i) => {
        const g = groups[i];
        if (!g) return;
        const p = draw(s, i, t);
        const [near, far, dots] = g.children;
        near.setAttribute("d", p.near);
        far.setAttribute("d", p.far);
        if (dots) dots.setAttribute("d", p.dots);
      });
    };
    tick(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [live, specs]);
  return /* @__PURE__ */ jsx("svg", { ref: svgRef, className: "uipack-deck-polyhedra", viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false", children: specs.map((s, i) => /* @__PURE__ */ jsxs("g", { "data-line": s.tone, children: [
    /* @__PURE__ */ jsx("path", { className: "uipack-deck-polyhedra__near", d: still[i].near }),
    /* @__PURE__ */ jsx("path", { className: "uipack-deck-polyhedra__far", d: still[i].far }),
    s.dots && /* @__PURE__ */ jsx("path", { className: "uipack-deck-polyhedra__dots", d: still[i].dots })
  ] }, i)) });
}
function draw(spec, index, t) {
  const pose = poseAt(spec, index, t);
  const p = project(SOLIDS[spec.solid], pose.x, pose.y, spec.size, pose.rx, pose.ry, pose.rz);
  const dots = spec.dots ? p.points.filter((q) => q.z > 0).map((q) => `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h0.01`).join("") : "";
  return { near: p.near, far: p.far, dots };
}
export {
  CountUp,
  LetterReveal,
  Polyhedra
};
