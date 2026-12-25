// src/deck/transitions.ts
import { cubicBezier, lerpRect } from "../math.js";
import { smoothstep, zoomFrame } from "../zoom-math.js";
var CANVAS_WIDTH = 1920;
var CANVAS_HEIGHT = 1080;
var TRAVEL_CURVE = [0.55, 0, 0.15, 1];
var deckMotion = {
  quick: 160,
  base: 320,
  slow: 560,
  morph: 760,
  zoom: 1150,
  /** A bento camera move, cell to cell or back to the whole grid. */
  pan: 860,
  /** A number counting up to its value (CountUp). */
  count: 1200,
  stagger: 45,
  /** When an advance's incoming blocks start: while the outgoing slide is still leaving (it is gone at `quick`), so no frame is blank. */
  handoff: 90,
  settle: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  exit: "cubic-bezier(0.4, 0, 1, 1)",
  // Literals, not built from the curves: a module-level call would keep this module in every bundle
  // that imports the deck entry, used or not. test/deck.test.tsx checks they match the curves.
  travel: "cubic-bezier(0.55, 0, 0.15, 1)",
  travelCurve: TRAVEL_CURVE,
  /** The zoom camera's progress (in log scale): moving by 10% of the clock, landing softly. */
  camera: "cubic-bezier(0.3, 0.05, 0.25, 1)"
};
var cameraEase = /* @__PURE__ */ cubicBezier(0.3, 0.05, 0.25, 1);
var SLIDE_MOVES = ["push", "flip", "cube", "shutter", "blinds", "rise"];
var BLIND_SLATS = 8;
function blindsClip(t, slats = BLIND_SLATS, spread = 0.5) {
  const w = 100 / slats;
  const points = [];
  for (let i = 0; i < slats; i++) {
    const start = slats > 1 ? i / (slats - 1) * spread : 0;
    const local = Math.min(1, Math.max(0, (t - start) / (1 - spread)));
    const eased = 1 - Math.pow(1 - local, 3);
    const x0 = i * w;
    const x1 = x0 + w * eased;
    points.push(`${x0.toFixed(3)}% 100%`, `${x0.toFixed(3)}% 0%`, `${x1.toFixed(3)}% 0%`, `${x1.toFixed(3)}% 100%`);
  }
  return `polygon(${points.join(", ")})`;
}
function resolveTransition(from, to, transitionOf, fallback = "advance") {
  if (from === to) return { kind: "none" };
  if (Math.abs(from - to) !== 1) return { kind: "fade" };
  const t = transitionOf(Math.max(from, to)) ?? fallback;
  return typeof t === "string" ? { kind: t } : { kind: "zoom", zoom: t.zoom };
}
var slideZoomFrame = (target, width = CANVAS_WIDTH, height = CANVAS_HEIGHT) => zoomFrame(target, width, height);
function slideZoomWindow(target, width = CANVAS_WIDTH, height = CANVAS_HEIGHT, margin = 0.06) {
  const m = Math.min(target.w, target.h) * margin;
  const s = Math.max(0, Math.min((target.w - 2 * m) / width, (target.h - 2 * m) / height));
  const w = width * s;
  const h = height * s;
  return { x: target.x + (target.w - w) / 2, y: target.y + (target.h - h) / 2, w, h };
}
function slideZoomSamples(target, forward, samples = 24, width = CANVAS_WIDTH, height = CANVAS_HEIGHT, radius = 6) {
  const frame = zoomFrame(slideZoomWindow(target, width, height), width, height);
  if (!frame) return null;
  const out = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = forward ? cameraEase(t) : 1 - cameraEase(t);
    const corner = radius * frame.Z * (1 - smoothstep(0.6, 1, p));
    out.push({
      offset: t,
      p,
      outer: `scale(${Math.pow(frame.Z, p).toFixed(5)})`,
      inner: `scale(${Math.pow(frame.Z, p - 1).toFixed(5)})`,
      clip: `inset(0px round ${corner.toFixed(2)}px)`,
      innerOpacity: smoothstep(0.03, 0.12, p)
    });
  }
  return out;
}
function flipFrom(from, to, scale, fit = "auto", textScale) {
  if (textScale && fit !== "stretch") {
    return {
      transform: `translate(${((from.x - to.x) / scale).toFixed(2)}px, ${((from.y - to.y) / scale).toFixed(2)}px) scale(${textScale.toFixed(4)})`
    };
  }
  let sx = from.w / Math.max(to.w, 0.01);
  let sy = from.h / Math.max(to.h, 0.01);
  const aspectGap = Math.abs(Math.log(from.w / from.h / (to.w / to.h)));
  if (fit === "uniform" || fit === "auto" && aspectGap < 0.25) {
    sx = sy;
  }
  return {
    transform: `translate(${((from.x - to.x) / scale).toFixed(2)}px, ${((from.y - to.y) / scale).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
  };
}
var overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
var rectOf = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
function blocksOf(layer) {
  let node = layer.querySelector(".uipack-deck-slide") ?? layer;
  if (node === layer) {
    while (node.children.length === 1 && node.firstElementChild) node = node.firstElementChild;
  }
  return Array.from(node.children).filter(
    (el) => el instanceof HTMLElement && !el.classList.contains("uipack-deck-layer__bg") && // The footer sits in the same place on every slide; it crossfades rather than moving.
    !el.classList.contains("uipack-deck-footer")
  );
}
function partitionForMorph(root, keys) {
  const matched = /* @__PURE__ */ new Map();
  const rest = [];
  const containers = [];
  const walk = (el) => {
    for (const child of Array.from(el.children)) {
      if (!(child instanceof HTMLElement) && !(child instanceof SVGElement)) continue;
      if (child.classList.contains("uipack-deck-layer__bg")) continue;
      const key = child.getAttribute("data-morph");
      if (key && keys.has(key)) matched.set(key, child);
      else if (keys.size && child.querySelector(Array.from(keys, (k) => `[data-morph="${CSS.escape(k)}"]`).join(","))) {
        containers.push(child);
        walk(child);
      } else rest.push(child);
    }
  };
  walk(root);
  return { matched, rest, containers };
}
function paintsBox(el) {
  const cs = getComputedStyle(el);
  const clear = (c) => c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
  return !clear(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 && !clear(cs.borderTopColor) || parseFloat(cs.borderLeftWidth) > 0 && !clear(cs.borderLeftColor) || cs.boxShadow && cs.boxShadow !== "none";
}
function paintFrames(el, visible) {
  const cs = getComputedStyle(el);
  const shown = { backgroundColor: cs.backgroundColor, borderColor: cs.borderTopColor, boxShadow: cs.boxShadow };
  const clear = { backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" };
  return visible === "from" ? [shown, clear] : [clear, shown];
}
var unbuilt = (el) => el.hasAttribute("data-build") && !el.hasAttribute("data-built");
var isText = (el) => /^(H[1-6]|P|SPAN|B|STRONG|EM|SMALL|LABEL|Q|BLOCKQUOTE)$/.test(el.tagName);
var fontSizeOf = (el) => parseFloat(getComputedStyle(el).fontSize) || 1;
var morphKeys = (layer) => new Set(Array.from(layer.querySelectorAll("[data-morph]"), (el) => el.getAttribute("data-morph")));
function runTransition(opts) {
  const { from, to, direction, scale, reducedMotion } = opts;
  let { kind } = opts.transition;
  if (typeof from.animate !== "function") return [];
  if (reducedMotion && kind !== "none") kind = "fade";
  const anims = [];
  const play = (el, keyframes, options) => {
    anims.push(el.animate(keyframes, { fill: "both", ...options }));
  };
  const bgOf = (layer) => layer.querySelector(":scope > .uipack-deck-layer__bg");
  if (kind === "zoom") {
    const zoomInto = direction === 1;
    const outer = zoomInto ? from : to;
    const inner = zoomInto ? to : from;
    const target = outer.querySelector(`[data-morph="${CSS.escape(opts.transition.zoom ?? "")}"]`);
    const layerRect = rectOf(outer);
    const box = target && rectOf(target);
    const local = box && {
      x: (box.x - layerRect.x) / scale,
      y: (box.y - layerRect.y) / scale,
      w: box.w / scale,
      h: box.h / scale
    };
    const radius = target ? parseFloat(getComputedStyle(target).borderTopLeftRadius) / scale || 0 : 0;
    const samples = local ? slideZoomSamples(local, zoomInto, 24, CANVAS_WIDTH, CANVAS_HEIGHT, radius) : null;
    if (!samples) kind = "fade";
    else {
      const frame = slideZoomFrame(slideZoomWindow(local));
      const origin = `${frame.fx.toFixed(2)}px ${frame.fy.toFixed(2)}px`;
      inner.style.zIndex = "2";
      const timing = { duration: deckMotion.zoom, easing: "linear" };
      play(
        outer,
        samples.map((s) => ({ offset: s.offset, transform: s.outer, transformOrigin: origin })),
        timing
      );
      play(
        inner,
        samples.map((s) => ({
          offset: s.offset,
          transform: s.inner,
          transformOrigin: origin,
          clipPath: s.clip,
          opacity: s.innerOpacity
        })),
        timing
      );
      for (const child of Array.from(target.children)) {
        play(
          child,
          samples.map((s) => ({ offset: s.offset, opacity: 1 - smoothstep(0, 0.05, s.p) })),
          timing
        );
      }
      if (paintsBox(target)) {
        const cs = getComputedStyle(target);
        const edge = { borderColor: cs.borderTopColor, boxShadow: cs.boxShadow };
        const clear = { borderColor: "transparent", boxShadow: "none" };
        const at = (p) => samples.find((s) => zoomInto ? s.p >= p : s.p <= p)?.offset ?? 1;
        play(
          target,
          zoomInto ? [edge, { ...edge, offset: at(0.42) }, { ...clear, offset: at(0.66) }, clear] : [clear, { ...clear, offset: at(0.66) }, { ...edge, offset: at(0.42) }, edge],
          timing
        );
      }
      const around = partitionForMorph(outer, /* @__PURE__ */ new Set([opts.transition.zoom])).rest;
      const fade = zoomInto ? [{ opacity: 1, easing: "ease-in-out" }, { opacity: 0, offset: 0.25 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.75, easing: "ease-in-out" }, { opacity: 1 }];
      for (const el of around) play(el, fade, timing);
      return anims;
    }
  }
  if (kind === "morph") {
    const fromKeys = morphKeys(from);
    const shared = new Set([...morphKeys(to)].filter((k) => fromKeys.has(k)));
    if (shared.size === 0) kind = "fade";
    else {
      const out = partitionForMorph(from, shared);
      const inn = partitionForMorph(to, shared);
      const travel = { duration: deckMotion.morph, easing: deckMotion.travel };
      const path = [];
      const early = [];
      for (const key of shared) {
        const a = out.matched.get(key);
        const b = inn.matched.get(key);
        if (!a || !b) continue;
        const ra = rectOf(a);
        const rb = rectOf(b);
        const fit = b.getAttribute("data-morph-fit") ?? "auto";
        const text = isText(a) && isText(b) ? fontSizeOf(a) / fontSizeOf(b) : void 0;
        const [bIn, aOut] = text ? [0.08, 0.06] : [0.3, 0.36];
        const start = text ? { x: ra.x, y: ra.y, w: rb.w * text, h: rb.h * text } : ra;
        for (const p of [0.7, 0.85, 0.95]) path.push(lerpRect(start, rb, p));
        for (const p of [0, 0.1, 0.25, 0.45, 0.65, 0.85, 1]) early.push(lerpRect(start, rb, p));
        const fromB = flipFrom(ra, rb, scale, fit, text).transform;
        const fromA = flipFrom(rb, ra, scale, fit, text && 1 / text).transform;
        const swap = { duration: deckMotion.morph, easing: "linear" };
        play(
          b,
          [
            { transformOrigin: "0 0", transform: fromB },
            { transformOrigin: "0 0", transform: "none" }
          ],
          travel
        );
        play(b, [{ opacity: 0 }, { opacity: 1, offset: bIn }, { opacity: 1 }], swap);
        play(
          a,
          [
            { transformOrigin: "0 0", transform: "none" },
            { transformOrigin: "0 0", transform: fromA }
          ],
          travel
        );
        play(
          a,
          [{ opacity: 1 }, { opacity: 1, offset: text ? 0 : bIn * 0.6 }, { opacity: 0, offset: aOut }, { opacity: 0 }],
          swap
        );
      }
      const leave = { duration: deckMotion.quick, easing: deckMotion.exit };
      const besideOut = (el) => Boolean(el.parentElement && out.containers.includes(el.parentElement) && isText(el.parentElement));
      const crossed = (el) => {
        const r = rectOf(el);
        return early.some((p) => overlaps(p, r));
      };
      const incomingText = inn.rest.filter((el) => isText(el) && !unbuilt(el)).map(rectOf);
      const fromArea = rectOf(from).w * rectOf(from).h;
      const wordsOnWords = (kids) => kids.some((k) => isText(k) && incomingText.some((r) => overlaps(r, rectOf(k))));
      const outgoing = out.rest.flatMap((el) => {
        const r = rectOf(el);
        const kids = Array.from(el.children).filter((c) => c instanceof HTMLElement);
        if (r.w * r.h > fromArea / 6 && kids.length > 1 && crossed(el)) return kids;
        return !isText(el) && kids.length > 1 && wordsOnWords(kids) ? kids : [el];
      });
      const handedOver = [];
      for (const el of outgoing) {
        if (besideOut(el)) play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: deckMotion.morph * 0.08, easing: "linear" });
        else if (crossed(el)) play(el, [{ opacity: 1 }, { opacity: 0 }], leave);
        else if (isText(el) && incomingText.some((r) => overlaps(r, rectOf(el)))) {
          handedOver.push(rectOf(el));
          play(el, [{ opacity: 1 }, { opacity: 1, offset: 0.66, easing: "ease-in" }, { opacity: 0 }], {
            duration: deckMotion.morph * 0.5,
            easing: "linear"
          });
        } else
          play(el, [{ opacity: 1 }, { opacity: 1, offset: 0.55, easing: "ease-in-out" }, { opacity: 0 }], {
            duration: deckMotion.morph * 0.6,
            easing: "linear"
          });
      }
      for (const el of out.containers) if (paintsBox(el)) play(el, paintFrames(el, "from"), leave);
      const beside = (el) => Boolean(el.parentElement && inn.containers.includes(el.parentElement) && isText(el.parentElement));
      const underPath = (el) => {
        const r = rectOf(el);
        return path.some((p) => overlaps(p, r));
      };
      const layerArea = rectOf(to).w * rectOf(to).h;
      const incoming = inn.rest.flatMap((el) => {
        const r = rectOf(el);
        const kids = Array.from(el.children).filter((c) => c instanceof HTMLElement);
        return r.w * r.h > layerArea / 6 && kids.length > 1 && underPath(el) ? kids : [el];
      }).filter((el) => !unbuilt(el));
      let i = 0;
      for (const el of incoming) {
        if (beside(el) || underPath(el)) {
          play(el, [{ opacity: 0 }, { opacity: 1 }], {
            duration: deckMotion.base,
            delay: deckMotion.morph * 0.72,
            easing: deckMotion.settle
          });
        } else {
          const after = isText(el) && handedOver.some((r) => overlaps(r, rectOf(el))) ? deckMotion.morph * 0.5 : 0;
          play(
            el,
            [
              { opacity: 0, transform: "translateY(14px)" },
              { opacity: 1, transform: "none" }
            ],
            {
              duration: deckMotion.slow,
              delay: Math.max(after, deckMotion.morph * 0.4 + Math.min(i++, 6) * deckMotion.stagger),
              easing: deckMotion.settle
            }
          );
        }
      }
      for (const el of inn.containers) {
        if (paintsBox(el))
          play(el, paintFrames(el, "to"), {
            duration: deckMotion.slow,
            delay: deckMotion.morph * 0.4,
            easing: deckMotion.settle
          });
      }
      const bg = bgOf(to);
      if (bg)
        play(bg, [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1, offset: 0.62 }, { opacity: 1 }], {
          duration: deckMotion.morph,
          easing: "linear"
        });
      return anims;
    }
  }
  if (SLIDE_MOVES.includes(kind)) {
    playSlideMove(kind, from, to, direction, play);
    return anims;
  }
  if (kind === "advance") {
    from.style.zIndex = "2";
    const shift = 40 * direction;
    play(from, [{ transform: "none" }, { transform: `translateX(${-shift}px)` }], {
      duration: deckMotion.base,
      easing: deckMotion.exit
    });
    play(from, [{ opacity: 1 }, { opacity: 0 }], { duration: deckMotion.quick, easing: "ease-in" });
    const blocks = blocksOf(to).filter((el) => !unbuilt(el));
    (blocks.length ? blocks : [to]).forEach(
      (el, i) => play(
        el,
        [
          { opacity: 0, transform: `translateX(${shift * 1.4}px)` },
          { opacity: 1, transform: "none" }
        ],
        {
          duration: deckMotion.slow,
          delay: deckMotion.handoff + Math.min(i, 7) * deckMotion.stagger,
          easing: deckMotion.settle
        }
      )
    );
    return anims;
  }
  if (kind === "fade") {
    from.style.zIndex = "2";
    play(from, [{ opacity: 1 }, { opacity: 0 }], {
      duration: reducedMotion ? deckMotion.quick : deckMotion.base,
      easing: "ease-out"
    });
  }
  return anims;
}
function playSlideMove(kind, from, to, direction, play) {
  const d = direction;
  if (kind === "push") {
    const timing = { duration: deckMotion.slow, easing: deckMotion.travel };
    play(from, [{ transform: "none" }, { transform: `translateX(${-100 * d}%)` }], timing);
    play(to, [{ transform: `translateX(${100 * d}%)` }, { transform: "none" }], timing);
    return;
  }
  if (kind === "cube") {
    const timing = { duration: deckMotion.morph, easing: deckMotion.travel };
    from.style.backfaceVisibility = to.style.backfaceVisibility = "hidden";
    const fromOrigin = d === 1 ? "100% 50%" : "0% 50%";
    const toOrigin = d === 1 ? "0% 50%" : "100% 50%";
    play(
      from,
      [
        {
          transformOrigin: fromOrigin,
          transform: `translateX(0%) rotateY(0deg) scale(1)`,
          filter: "brightness(1)"
        },
        {
          transformOrigin: fromOrigin,
          transform: `translateX(${-50 * d}%) rotateY(${-45 * d}deg) scale(0.86)`,
          offset: 0.5
        },
        {
          transformOrigin: fromOrigin,
          transform: `translateX(${-100 * d}%) rotateY(${-90 * d}deg) scale(1)`,
          filter: "brightness(0.82)"
        }
      ],
      timing
    );
    play(
      to,
      [
        {
          transformOrigin: toOrigin,
          transform: `translateX(${100 * d}%) rotateY(${90 * d}deg) scale(1)`,
          filter: "brightness(0.82)"
        },
        {
          transformOrigin: toOrigin,
          transform: `translateX(${50 * d}%) rotateY(${45 * d}deg) scale(0.86)`,
          offset: 0.5
        },
        { transformOrigin: toOrigin, transform: `translateX(0%) rotateY(0deg) scale(1)`, filter: "brightness(1)" }
      ],
      timing
    );
    return;
  }
  if (kind === "flip") {
    const half = deckMotion.morph / 2;
    play(
      from,
      [
        { transform: `rotateY(0deg) scale(1)`, filter: "brightness(1)" },
        { transform: `rotateY(${-90 * d}deg) scale(0.88)`, filter: "brightness(0.85)" }
      ],
      { duration: half, easing: "cubic-bezier(0.55, 0, 1, 0.45)" }
    );
    play(from, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: half - 1 });
    play(
      to,
      [
        { transform: `rotateY(${90 * d}deg) scale(0.88)`, filter: "brightness(0.85)" },
        { transform: `rotateY(0deg) scale(1)`, filter: "brightness(1)" }
      ],
      { duration: half, delay: half, easing: deckMotion.settle }
    );
    return;
  }
  if (kind === "rise") {
    from.style.zIndex = "2";
    play(
      from,
      [
        { opacity: 1, transform: "none", filter: "blur(0px)" },
        { opacity: 0, transform: `translateY(${-24 * d}px) scale(0.97)`, filter: "blur(8px)" }
      ],
      { duration: deckMotion.base, easing: deckMotion.exit }
    );
    play(
      to,
      [
        { opacity: 0, transform: `translateY(${72 * d}px) scale(1.02)`, filter: "blur(10px)" },
        { opacity: 1, transform: "none", filter: "blur(0px)" }
      ],
      { duration: deckMotion.slow, delay: deckMotion.handoff, easing: deckMotion.settle }
    );
    return;
  }
  const top = d === 1 ? to : from;
  top.style.zIndex = "2";
  const frames = kind === "shutter" ? [{ clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }] : Array.from({ length: 17 }, (_, i) => ({ offset: i / 16, clipPath: blindsClip(i / 16) }));
  const easing = kind === "shutter" ? deckMotion.travel : "linear";
  play(top, frames, { duration: deckMotion.slow, easing, direction: d === 1 ? "normal" : "reverse" });
  const under = d === 1 ? from : to;
  play(
    under,
    [
      { transform: "none", filter: "brightness(1)" },
      { transform: "scale(0.98)", filter: "brightness(0.9)" }
    ],
    {
      duration: deckMotion.slow,
      easing: deckMotion.settle,
      direction: d === 1 ? "normal" : "reverse"
    }
  );
}
export {
  BLIND_SLATS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  SLIDE_MOVES,
  blindsClip,
  blocksOf,
  deckMotion,
  flipFrom,
  partitionForMorph,
  resolveTransition,
  runTransition,
  slideZoomFrame,
  slideZoomSamples,
  slideZoomWindow
};
