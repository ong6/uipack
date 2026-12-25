import "./chunk-P3A5NQRV.js";
import { DeckPlayer } from "../deck/DeckPlayer.js";
import { SlideThumbnail } from "../deck/player/Layer.js";
import { Build, Morph, Slide } from "../deck/parts.js";
import { CountUp, LetterReveal, Polyhedra } from "../deck/kinetic.js";
var PHI = (1 + Math.sqrt(5)) / 2;
function edgesByLength(vertices) {
  let min = 1 / 0;
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) min = Math.min(min, d(vertices[i], vertices[j]));
  const out = [];
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) d(vertices[i], vertices[j]) < min * 1.01 && out.push([i, j]);
  return out;
}
function unit(vertices) {
  const r = Math.max(...vertices.map((v) => Math.hypot(...v)));
  return vertices.map((v) => [v[0] / r, v[1] / r, v[2] / r]);
}
function build(vertices) {
  const v = unit(vertices);
  return { vertices: v, edges: edgesByLength(v) };
}
var signs = [-1, 1], SOLIDS = {
  tetrahedron: /* @__PURE__ */ build([
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1]
  ]),
  cube: /* @__PURE__ */ build(signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z])))),
  octahedron: /* @__PURE__ */ build([
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1]
  ]),
  icosahedron: /* @__PURE__ */ build(
    signs.flatMap((a) => signs.flatMap((b) => [[0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]]))
  ),
  dodecahedron: /* @__PURE__ */ build([
    ...signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => [x, y, z]))),
    ...signs.flatMap(
      (a) => signs.flatMap((b) => [[0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [b * PHI, 0, a / PHI]])
    )
  ]),
  // A triangular prism: two triangles and the three edges joining them (not regular, so its edges
  // are listed rather than found by length).
  prism: /* @__PURE__ */ (() => {
    const tri = [0, 1, 2].map((i) => [Math.cos(i * 2 * Math.PI / 3), Math.sin(i * 2 * Math.PI / 3)]);
    return { vertices: unit([...tri.map(([x, y]) => [x, y, -0.8]), ...tri.map(([x, y]) => [x, y, 0.8])]), edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [3, 4],
      [4, 5],
      [5, 3],
      [0, 3],
      [1, 4],
      [2, 5]
    ] };
  })()
}, SOLID_NAMES = /* @__PURE__ */ Object.keys(SOLIDS);
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var SLIDE_MARGINS = { top: 112, right: 144, bottom: 88, left: 144 }, DRIFT = { x: 26, y: 18 }, GAP = 8;
function scatter(count, seed = 1, width = 1920, height = 1080, margins = SLIDE_MARGINS) {
  const rand = seeded(seed), pick = () => SOLID_NAMES[Math.floor(rand() * SOLID_NAMES.length)], beside = (side, size, along) => {
    const reach = size + DRIFT.x + GAP;
    return { x: side === "left" ? margins.left - reach : width - margins.right + reach, y: along * height };
  }, over = (side, size, along) => {
    const reach = size + DRIFT.y + GAP;
    return { x: along * width, y: side === "top" ? margins.top - reach : height - margins.bottom + reach };
  }, out = [];
  for (let i = 0; i < count; i++)
    if (i === 0) {
      const size = 64 + rand() * 12, reach = (size + Math.hypot(DRIFT.x, DRIFT.y) + GAP) * Math.SQRT1_2;
      out.push({
        solid: "icosahedron",
        x: width - margins.right + reach,
        y: margins.top - reach,
        size,
        tone: "ink",
        dots: !0
      });
    } else if (i === 1) {
      const size = 58 + rand() * 18;
      out.push({ solid: pick(), ...beside("left", size, 0.72 + rand() * 0.14), size, tone: "accent" });
    } else if (i < 4) {
      const right = i === 2, size = 120 + rand() * 50, along = right ? 0.42 + rand() * 0.26 : 0.2 + rand() * 0.2;
      out.push({ solid: pick(), ...beside(right ? "right" : "left", size, along), size, tone: "faint" });
    } else {
      const solid = pick(), size = 28 + rand() * 38, place = () => {
        const along = 0.04 + rand() * 0.92, side = i % 4;
        return side === 0 ? over("bottom", size, along) : side === 1 ? over("top", size, along) : beside(side === 2 ? "right" : "left", size, along);
      }, air = (at) => Math.min(...out.map((other) => Math.hypot(other.x - at.x, other.y - at.y) - other.size - size));
      let best = place();
      for (let tries = 0; tries < 12 && air(best) < 2 * DRIFT.x; tries++) {
        const next = place();
        air(next) > air(best) && (best = next);
      }
      out.push({ solid, ...best, size, tone: "faint" });
    }
  return out;
}
import { jsx, jsxs } from "react/jsx-runtime";
function PointsSlide({ eyebrow, headline, points, source, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "points", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsx("ul", { className: "uipack-deck-points", children: points.map((p) => /* @__PURE__ */ jsx("li", { children: p }, p)) }),
    source && /* @__PURE__ */ jsx("p", { className: "uipack-deck-label uipack-deck-points__source", children: source })
  ] });
}
function SectionSlide({ eyebrow, headline, number, lede, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "section", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    lede && /* @__PURE__ */ jsx("p", { className: "uipack-deck-lede", children: lede }),
    /* @__PURE__ */ jsx("p", { className: "uipack-deck-section-number", "aria-hidden": "true", children: number })
  ] });
}
function QuoteSlide({ eyebrow, headline, quote, attribution, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "quote", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsxs("figure", { className: "uipack-deck-quote", children: [
      /* @__PURE__ */ jsx("blockquote", { children: /* @__PURE__ */ jsx("p", { children: quote }) }),
      /* @__PURE__ */ jsx("figcaption", { className: "uipack-deck-label", children: attribution })
    ] })
  ] });
}
function FactSlide({ eyebrow, headline, value, unit: unit2, baseline, source, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "fact", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-fact", children: [
      /* @__PURE__ */ jsxs("p", { className: "uipack-deck-number", children: [
        value,
        unit2 && /* @__PURE__ */ jsx("span", { className: "uipack-deck-fact__unit", children: unit2 })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "uipack-deck-fact__baseline", children: baseline })
    ] }),
    source && /* @__PURE__ */ jsx("p", { className: "uipack-deck-label uipack-deck-fact__source", children: source })
  ] });
}
function EndSlide({ eyebrow, headline, action, owner, date, lede, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "end", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    lede && /* @__PURE__ */ jsx("p", { className: "uipack-deck-lede", children: lede }),
    /* @__PURE__ */ jsxs("dl", { className: "uipack-deck-end", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "Decision" }),
        /* @__PURE__ */ jsx("dd", { children: action })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "Owner" }),
        /* @__PURE__ */ jsx("dd", { children: owner })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "By" }),
        /* @__PURE__ */ jsx("dd", { children: date })
      ] })
    ] })
  ] });
}
function pointsSlide({ eyebrow, headline, points, source, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    points,
    source,
    ...source ? { slots: { source } } : {},
    render: () => /* @__PURE__ */ jsx(PointsSlide, { eyebrow, headline, points, source, footer })
  };
}
function sectionSlide({ eyebrow, headline, number, lede, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    lede,
    slots: { number },
    render: () => /* @__PURE__ */ jsx(SectionSlide, { eyebrow, headline, number, lede, footer })
  };
}
function quoteSlide({ eyebrow, headline, quote, attribution, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    slots: { quote, attribution },
    render: () => /* @__PURE__ */ jsx(QuoteSlide, { eyebrow, headline, quote, attribution, footer })
  };
}
function factSlide({
  eyebrow,
  headline,
  value,
  unit: unit2,
  baseline,
  source,
  footer,
  ...meta
}) {
  return {
    ...meta,
    headline,
    eyebrow,
    source,
    slots: { value, baseline, ...unit2 ? { unit: unit2 } : {}, ...source ? { source } : {} },
    render: () => /* @__PURE__ */ jsx(
      FactSlide,
      {
        eyebrow,
        headline,
        value,
        unit: unit2,
        baseline,
        source,
        footer
      }
    )
  };
}
function endSlide({
  eyebrow,
  headline,
  action,
  owner,
  date,
  lede,
  footer,
  ...meta
}) {
  return {
    ...meta,
    headline,
    eyebrow,
    lede,
    slots: { action, owner, date },
    render: () => /* @__PURE__ */ jsx(EndSlide, { eyebrow, headline, action, owner, date, lede, footer })
  };
}
var TITLE_WORDS = { presented: 6, "read-alone": 14 }, MAX_POINTS = 4, PRESENTED_TITLE_AIM = [2, 5], NOTE_CUE_WORDS = 60, SLOT_BUDGETS = {
  title: {
    role: "Short name for the overview, counter and screen readers; never longer than a headline",
    maxWords: 14,
    overflow: "ellipsis"
  },
  eyebrow: {
    role: "Optional, off by default: a section name above the headline, never the claim",
    minWords: 1,
    maxWords: 4,
    maxLines: 1,
    charsPerLine: 40,
    maxSentences: 0,
    overflow: "wrap"
  },
  headline: {
    role: `Presented: a ${PRESENTED_TITLE_AIM.join("\u2013")} word spoken verdict (a bare label only on agenda, section and mechanism slides). Read-alone: the conclusion as one sentence`,
    minWords: 1,
    maxWords: 14,
    maxLines: 2,
    charsPerLine: 44,
    maxSentences: 1,
    overflow: "wrap-balance"
  },
  lede: {
    role: "Optional, off by default: one plain sentence under the headline, for a caveat the slide can't lose",
    maxWords: 30,
    maxLines: 3,
    charsPerLine: 60,
    maxSentences: 1,
    overflow: "wrap"
  },
  point: {
    role: "Body: a fragment that carries a number or a cue to talk from, 2\u20134 a slide, no full stop",
    maxWords: 8,
    maxLines: 1,
    charsPerLine: 48,
    maxSentences: 0,
    overflow: "wrap"
  },
  label: { role: "Inside a drawing or a tile", maxWords: 3, maxSentences: 0, overflow: "wrap" },
  quote: {
    role: "Quote archetype: the words someone said",
    maxWords: 30,
    maxLines: 4,
    charsPerLine: 40,
    maxSentences: 2,
    overflow: "wrap-balance"
  },
  attribution: {
    role: "Quote archetype: who said it, in what role",
    maxWords: 8,
    maxLines: 1,
    charsPerLine: 60,
    maxSentences: 0,
    overflow: "wrap"
  },
  value: { role: "Fact archetype: the one number", maxChars: 6, overflow: "wrap" },
  unit: { role: "Fact archetype: what the number counts", maxWords: 4, maxSentences: 0, overflow: "wrap" },
  baseline: {
    role: "Fact archetype: the comparison and window",
    maxWords: 12,
    maxLines: 1,
    charsPerLine: 70,
    maxSentences: 1,
    overflow: "wrap"
  },
  number: { role: "Section archetype: the part number", maxChars: 3, overflow: "wrap" },
  action: {
    role: "End archetype: the decision or action asked for",
    minWords: 2,
    maxWords: 12,
    maxLines: 2,
    charsPerLine: 32,
    maxSentences: 1,
    overflow: "wrap"
  },
  owner: {
    role: "End archetype: who decides or acts (a team or role)",
    minWords: 1,
    maxWords: 5,
    maxSentences: 0,
    overflow: "wrap"
  },
  date: { role: "End archetype: a calendar date", minWords: 1, maxWords: 4, maxSentences: 0, overflow: "wrap" },
  source: {
    role: "Footer: the named artifact behind the numbers",
    maxWords: 30,
    maxLines: 2,
    charsPerLine: 110,
    overflow: "wrap"
  }
}, WORD_GUIDES = {
  presentedTitle: { aim: PRESENTED_TITLE_AIM, max: TITLE_WORDS.presented },
  /** A title read without its speaker: the claim as one sentence. */
  readAloneTitle: [3, TITLE_WORDS["read-alone"]],
  /** A web section head: short and plain, naming what the reader gets. */
  webSectionHead: [2, 5],
  /** A label inside a drawing: two or three words, under the label slot's cap. */
  drawingLabel: [2, SLOT_BUDGETS.label.maxWords],
  /** Body points on one slide (a count of points, not words). */
  pointsPerSlide: [2, MAX_POINTS],
  pointWords: SLOT_BUDGETS.point.maxWords,
  cueWords: NOTE_CUE_WORDS
}, slotWords = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
function slotSentences(text) {
  const t = text.trim();
  return t ? (t.match(/[.!?](?=\s+[A-Z“"])/g)?.length ?? 0) + (/[.!?]["”)]?$/.test(t) ? 1 : 0) : 0;
}
function slotLines(text, charsPerLine) {
  let lines = 1, used = 0;
  for (const word of text.trim().split(/\s+/)) {
    const need = used === 0 ? word.length : used + 1 + word.length;
    need > charsPerLine && used > 0 ? (lines++, used = word.length) : used = need;
  }
  return lines;
}
function slotProblems(slot, text) {
  const b = SLOT_BUDGETS[slot], words = slotWords(text).length, out = [];
  if (b.minWords !== void 0 && words < b.minWords && out.push(`${words} word${words === 1 ? "" : "s"}, at least ${b.minWords}`), b.maxWords !== void 0 && words > b.maxWords && out.push(`${words} words, at most ${b.maxWords}`), b.maxChars !== void 0 && text.trim().length > b.maxChars && out.push(`${text.trim().length} characters, at most ${b.maxChars}`), b.maxLines !== void 0 && b.charsPerLine) {
    const lines = slotLines(text, b.charsPerLine);
    lines > b.maxLines && out.push(`about ${lines} lines, at most ${b.maxLines}`);
  }
  if (b.maxSentences !== void 0) {
    const n = slotSentences(text);
    b.maxSentences === 0 && n > 0 && words > 3 ? out.push(slot === "point" ? "a full sentence, where a fragment belongs" : "a sentence, where a label belongs") : b.maxSentences > 0 && n > b.maxSentences && out.push(`${n} sentences, at most ${b.maxSentences}`);
  }
  return out;
}
var CANVAS_WIDTH = 1920, CANVAS_HEIGHT = 1080, TRAVEL_CURVE = [0.55, 0, 0.15, 1], deckMotion = {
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
}, SLIDE_MOVES = ["push", "flip", "cube", "shutter", "blinds", "rise"], BLIND_SLATS = 8;
function blindsClip(t, slats = BLIND_SLATS, spread = 0.5) {
  const w = 100 / slats, points = [];
  for (let i = 0; i < slats; i++) {
    const start = slats > 1 ? i / (slats - 1) * spread : 0, local = Math.min(1, Math.max(0, (t - start) / (1 - spread))), eased = 1 - Math.pow(1 - local, 3), x0 = i * w, x1 = x0 + w * eased;
    points.push(`${x0.toFixed(3)}% 100%`, `${x0.toFixed(3)}% 0%`, `${x1.toFixed(3)}% 0%`, `${x1.toFixed(3)}% 100%`);
  }
  return `polygon(${points.join(", ")})`;
}
var SLIDE_ROLES = {
  cover: {
    label: "Cover",
    question: "What is this and why am I here?",
    job: "State the outcome the talk is about, in business terms, not the name of the system."
  },
  answer: {
    label: "Answer",
    question: "What's the point?",
    job: "The governing thought: the result, the recommendation or the thesis, in one sentence."
  },
  context: {
    label: "Context",
    question: "Where are we?",
    job: "The situation the room already agrees with. One slide, no history lesson."
  },
  problem: {
    label: "Problem",
    question: "What changed or went wrong?",
    job: "The complication that makes action necessary now, sized with a number."
  },
  evidence: {
    label: "Evidence",
    question: "Why should I believe it?",
    job: "One finding per slide: value, baseline, window and source."
  },
  mechanism: {
    label: "Mechanism",
    question: "How does it work?",
    job: "The system or cause, from overview into one part at a time."
  },
  option: {
    label: "Options",
    question: "What else could we do?",
    job: "Real alternatives, including doing nothing, compared on the same criteria."
  },
  recommendation: {
    label: "Recommendation",
    question: "Which one, and what do we give up?",
    job: "The chosen option, why it wins, and the trade-off accepted."
  },
  plan: {
    label: "Plan",
    question: "What happens next?",
    job: "Milestones, cost and how we'll know it worked."
  },
  risk: {
    label: "Risk",
    question: "What could go wrong?",
    job: "The top risk, its impact, the mitigation and the tripwire."
  },
  ask: {
    label: "Ask",
    question: "What do you need from me?",
    job: "A specific decision or action, with an owner and a date."
  },
  demo: {
    label: "Demo",
    question: "Show me.",
    job: "The real thing, one rehearsed path, with a recorded fallback."
  },
  appendix: {
    label: "Appendix",
    question: "Where's the detail?",
    job: "Backup for questions and async readers. Not presented."
  }
}, QUANTIFIED_ROLES = ["answer", "evidence", "problem", "recommendation"], REPEATABLE_ROLES = ["evidence", "mechanism", "demo", "appendix"], STORYLINE_TEMPLATES = [
  {
    id: "project-update",
    name: "Project update / results",
    use: "Status to leadership or stakeholders: where it stands, what it delivered, what you need.",
    slides: { min: 5, max: 8 },
    minutes: { min: 5, max: 10 },
    answerFirst: !0,
    remember: "Whether it's on track, the one number that proves it, and what you need from them.",
    beats: [
      {
        role: "answer",
        purpose: "Status and headline result in one sentence.",
        titlePattern: "<Project>: <on track | at risk | done>",
        example: "Index migration: on track",
        points: ["70% of traffic moved", "No regressions"],
        readAlone: "Search indexing migration is on track: 70% of traffic moved, no regressions",
        guidance: "Lead with the status word. If it is at risk, say so here, not on slide five."
      },
      {
        role: "evidence",
        purpose: "The result against the goal agreed at the start.",
        titlePattern: "<Metric>: <before> \u2192 <after>",
        example: "Freshness: 40 \u2192 6 min",
        points: ["Goal: 10 min", "Source: the indexing dashboard"],
        readAlone: "Index freshness improved from 40 minutes to 6 against a 10-minute goal",
        guidance: "Same metric and baseline as the last update. Source and window on the slide.",
        repeatable: !0
      },
      {
        role: "evidence",
        purpose: "Progress against the plan, including what slipped and why.",
        titlePattern: "Milestones: <N of M>",
        example: "Milestones: 4 of 6",
        points: ["Backfill slipped 2 weeks", "Cause: storage quota"],
        readAlone: "Four of six milestones are done and backfill is two weeks late on quota",
        guidance: "Report slips plainly with their cause. Surprises later cost more trust than slips now."
      },
      {
        role: "risk",
        purpose: "The one risk leadership should know about, and what you are doing about it.",
        titlePattern: "Could <milestone> slip?",
        example: "Could cutover slip?",
        points: ["Shard rebalancing may run long", "Dry run on 12 May decides"],
        readAlone: "A dry run on 12 May will show whether shard rebalancing delays cutover",
        guidance: "One risk with a mitigation beats a red-amber-green table of ten.",
        optional: !0
      },
      {
        role: "plan",
        purpose: "The next milestones with dates.",
        titlePattern: "Next: <milestone> <date>",
        example: "Next: cutover 30 May",
        points: ["Old cluster retired in June"],
        readAlone: "Next: full cutover by 30 May, then the old cluster is retired in June",
        guidance: "Dates, not quarters, for anything within six weeks."
      },
      {
        role: "ask",
        purpose: "The one thing you need from this audience.",
        titlePattern: "<Decision> by <date>",
        example: "Schema freeze from 20 May",
        points: ["Platform leads to approve", "Two weeks"],
        readAlone: "We need Platform leads to approve a two-week schema freeze from 20 May",
        guidance: "If you need nothing, say 'no asks; next update on <date>'. Silence reads as hiding."
      }
    ]
  },
  {
    id: "decision-request",
    name: "Proposal / decision request",
    use: "You want a decision, budget or headcount. SCQA with the recommendation stated up front.",
    slides: { min: 6, max: 9 },
    minutes: { min: 8, max: 15 },
    answerFirst: !0,
    remember: "The choice, what it costs, what it returns, and the date they have to decide by.",
    beats: [
      {
        role: "answer",
        purpose: "The recommendation and the ask in one line, before any background.",
        titlePattern: "<Recommendation>",
        example: "Resize uploads in a queue",
        points: ["Ends upload timeouts", "Needs one engineer"],
        readAlone: "One engineer can end upload timeouts by moving resizing to a queue",
        guidance: "Minto's governing thought. Executives may stop here; the rest is support."
      },
      {
        role: "context",
        purpose: "Situation: what the room already accepts.",
        titlePattern: "<What the system does> today",
        example: "Every upload resizes inline",
        points: ["Every image, before the request returns"],
        readAlone: "Uploads resize every image inline before the request returns",
        guidance: "One slide. If the room would nod at every word, it's the right context."
      },
      {
        role: "problem",
        purpose: "Complication: what broke or changed, sized, and why now.",
        titlePattern: "<How often it fails>",
        example: "4% of large uploads time out",
        points: ["Volume doubles by Q4"],
        readAlone: "Large uploads time out 4% of the time, and volume doubles by Q4",
        guidance: "A number with a source. 'Why now' turns a nice-to-have into a decision."
      },
      {
        role: "option",
        purpose: "Two or three real options, including doing nothing, on the same criteria.",
        titlePattern: "<N> options compared",
        example: "Three options compared",
        points: ["Bigger servers", "A resize queue", "Do nothing"],
        readAlone: "Three options: bigger servers, a resize queue, or doing nothing",
        guidance: "One comparison slide. A straw-man option tells the room the answer was rigged."
      },
      {
        role: "recommendation",
        purpose: "Why the chosen option wins and what you trade away.",
        titlePattern: "Why <option> wins",
        example: "Why the queue wins",
        points: ["Cost: thumbnails about 5 s later"],
        readAlone: "A queue ends timeouts at the cost of thumbnails arriving 5 seconds later",
        guidance: "Naming the cost is what makes the recommendation credible."
      },
      {
        role: "plan",
        purpose: "Cost, timeline and how you will know it worked.",
        titlePattern: "<Effort>",
        example: "Six engineer-weeks",
        points: ["Done when timeouts drop below 0.1%"],
        readAlone: "Six engineer-weeks, done when upload timeouts drop below 0.1%",
        guidance: "A success metric decided now stops the goalposts moving later."
      },
      {
        role: "risk",
        purpose: "The main risk and the tripwire that makes you reverse.",
        titlePattern: "Tripwire: <signal>",
        example: "Tripwire: queue lag over 1 min",
        points: ["Fall back to inline resizing"],
        readAlone: "If queue lag passes one minute, we fall back to inline resizing",
        guidance: "Reversibility lowers the bar for a yes.",
        optional: !0
      },
      {
        role: "ask",
        purpose: "The decision and what it costs, who makes it, by when, and what a no means.",
        titlePattern: "Approve <what> by <date>",
        example: "Approve the queue by 14 March",
        points: ["Platform leads", "Six engineer-weeks", "Later misses Q2 staffing"],
        readAlone: "Platform leads: approve the six-week queue by 14 March so Q2 can staff it",
        guidance: "Name what is approved and its cost on this slide; it stays up while the room decides."
      }
    ]
  },
  {
    id: "deep-dive",
    name: "Technical deep dive",
    use: "Explaining a system to engineers: why it matters, how it works, trade-offs, what's next.",
    slides: { min: 7, max: 12 },
    minutes: { min: 12, max: 25 },
    answerFirst: !1,
    remember: "One idea about how the system works, the number that shows it works, and the trade-off it makes.",
    beats: [
      {
        role: "answer",
        purpose: "The one idea the audience should leave with.",
        titlePattern: "<System> at <number>",
        example: "A rate limiter at 0.2 ms",
        points: ["Decides locally", "Syncs counts later"],
        readAlone: "The rate limiter adds 0.2 ms by deciding locally and syncing counts later",
        guidance: "State the one idea up front; everything after it explains or tests it. Say the full thesis aloud."
      },
      {
        role: "problem",
        purpose: "Why it matters: the constraint that makes the obvious design fail.",
        titlePattern: "<Naive approach> costs <number>",
        example: "A central counter costs 2 ms",
        points: ["One network hop", "On every request"],
        readAlone: "A central counter adds a 2 ms network hop to every request",
        guidance: "Engineers care about the design only once they feel the constraint."
      },
      {
        role: "mechanism",
        purpose: "The whole system on one slide, three to five parts.",
        titlePattern: "<N> parts",
        example: "Three parts",
        points: ["Local bucket", "Sync loop", "Global budget"],
        readAlone: "Three parts: a local bucket, a sync loop and a global budget",
        guidance: "Wrap each part in <Morph id> so the next slide can zoom into it."
      },
      {
        role: "mechanism",
        purpose: "Zoom into the part that holds the key idea. One part per slide.",
        titlePattern: "<Part>",
        example: "The local bucket",
        points: ["Refills from its share of the budget"],
        readAlone: "Each local bucket refills from its share of the global budget",
        guidance: "Zoom in, explain, come back out. Never zoom two levels without returning.",
        move: "zoom",
        repeatable: !0
      },
      {
        role: "mechanism",
        purpose: "Show the same thing changing: a request moving, state before and after.",
        titlePattern: "<Event>",
        example: "A burst",
        points: ["Drains one bucket", "The others keep serving"],
        readAlone: "A burst drains one bucket while the others keep serving",
        guidance: "Morph the same diagram rather than drawing a second one.",
        move: "morph",
        optional: !0
      },
      {
        role: "evidence",
        purpose: "Measured behaviour, with method and source.",
        titlePattern: "<Test>: <result>",
        example: "Load test: +0.2 ms",
        points: ["3% overshoot at peak", "Source: load test 12"],
        readAlone: "Load tests show 0.2 ms added latency and 3% overshoot at peak",
        guidance: "Say how it was measured. A benchmark without a method is an anecdote."
      },
      {
        role: "option",
        purpose: "Trade-offs and rejected alternatives.",
        titlePattern: "<Cost accepted> is the price",
        example: "Brief overshoot is the price",
        points: ["Buys: no extra network hop"],
        readAlone: "We accept brief overshoot in exchange for no extra network hop",
        guidance: "The trade-off slide is where senior engineers decide whether to trust you."
      },
      {
        role: "plan",
        purpose: "What's next and the open questions.",
        titlePattern: "Next: <work>, <date>",
        example: "Next: per-tenant budgets, Q3",
        points: ["Open: fairness under bursts"],
        readAlone: "Next: per-tenant budgets in Q3, with fairness under bursts still open",
        guidance: "Open questions invite the experts in the room to help.",
        optional: !0
      },
      {
        role: "ask",
        purpose: "What you want from the experts in the room.",
        titlePattern: "<Review / adopt / try> <what>",
        example: "Review the sync design",
        points: ["Storage team, by Friday", "Every comment folded in"],
        readAlone: "Storage team: review the sync design doc by Friday",
        guidance: "Engineers respond to a specific review request, not 'any questions?'."
      }
    ]
  },
  {
    id: "launch-demo",
    name: "Launch / demo",
    use: "Something shipped or is about to: show the before and after, earn adoption.",
    slides: { min: 5, max: 8 },
    minutes: { min: 5, max: 12 },
    answerFirst: !0,
    remember: "What users can do now that they couldn't before, the early result, and who switches it on next.",
    beats: [
      {
        role: "answer",
        purpose: "What shipped, for whom, and the change it makes.",
        titlePattern: "<What users can now do>",
        example: "Refunds take one click",
        points: ["Support agents, no ticket", "Was a two-day wait"],
        readAlone: "Support agents can now issue refunds in one click instead of a two-day ticket",
        guidance: "The user and the outcome, not the feature name."
      },
      {
        role: "problem",
        purpose: "The before: who felt the pain, sized.",
        titlePattern: "<Task> took <time>",
        example: "Refunds took two days",
        points: ["Every one needed an engineer"],
        readAlone: "Refunds took two days because every one needed an engineer",
        guidance: "Make the before concrete enough that the demo is a relief."
      },
      {
        role: "demo",
        purpose: "The after, in the product. One rehearsed path.",
        titlePattern: "Watch: <task>",
        example: "Watch: a duplicate charge",
        points: ["Refunded in under a minute"],
        readAlone: "Watch an agent refund a duplicate charge in under a minute",
        guidance: "Live with a recorded fallback. Morph from the before screen to the after.",
        move: "morph",
        repeatable: !0
      },
      {
        role: "mechanism",
        purpose: "Just enough how-it-works to trust it: guardrails and limits.",
        titlePattern: "<Guardrail>",
        example: "Limits still apply",
        points: ["Over an agent's limit \u2192 a lead approves"],
        readAlone: "Refunds over an agent's limit still route to a lead for approval",
        guidance: "Answer the question the room is already asking: what stops misuse?",
        optional: !0
      },
      {
        role: "evidence",
        purpose: "Early results, with window and source, and what isn't measured yet.",
        titlePattern: "<Result>",
        example: "1,200 refunds skipped engineering",
        points: ["In the first two weeks", "Source: the refunds log"],
        readAlone: "In the first two weeks, 1,200 refunds skipped the engineering queue",
        guidance: "Usage beats opinions. Say 'not measured yet' rather than imply a result."
      },
      {
        role: "plan",
        purpose: "Rollout: who gets it when, and what comes next.",
        titlePattern: "<Audience> by <date>",
        example: "All regions by 1 June",
        points: ["Partial refunds next"],
        readAlone: "All support regions get it by 1 June, then partial refunds",
        guidance: "Tell people exactly when it reaches them."
      },
      {
        role: "ask",
        purpose: "Adoption, feedback or a sponsor.",
        titlePattern: "<Turn on / try / send> <what>",
        example: "Switch your queues on",
        points: ["Team leads, by 15 May", "Feedback to me"],
        readAlone: "Team leads: switch your queues on by 15 May and send feedback to me",
        guidance: "Name who acts and where feedback goes."
      }
    ]
  },
  {
    id: "postmortem",
    name: "Postmortem / incident review",
    use: "After an incident: what happened, why, and what changes. Blameless and specific.",
    slides: { min: 6, max: 9 },
    minutes: { min: 8, max: 15 },
    answerFirst: !0,
    remember: "The impact in one number, the cause in one sentence, and the fix that stops it happening again.",
    beats: [
      {
        role: "answer",
        purpose: "Summary: what happened, impact, cause, status.",
        titlePattern: "<What> down <duration>",
        example: "Checkout down 42 minutes",
        points: ["Bad config push", "Fixed and guarded"],
        readAlone: "A bad config push took checkout down for 42 minutes and is now guarded",
        guidance: "Everyone in the room wants this sentence first. Systems, not names."
      },
      {
        role: "evidence",
        purpose: "Impact: who, how many, how long, with source.",
        titlePattern: "<N> <orders/users> affected",
        example: "About 18,000 failed orders",
        points: ["Most customers retried within an hour"],
        readAlone: "About 18,000 orders failed and most customers retried within an hour",
        guidance: "Give the denominator and the source (dashboard, logs, finance)."
      },
      {
        role: "evidence",
        purpose: "Timeline: detection, response, mitigation. Where the minutes went.",
        titlePattern: "Where the minutes went",
        example: "Where the minutes went",
        points: ["Alerts: 9 min", "Rollback: 25 min, slow tool"],
        readAlone: "Alerts took 9 minutes and a slow rollback tool took 25 more",
        guidance: "The gaps in the timeline are usually the real findings."
      },
      {
        role: "mechanism",
        purpose: "Root cause: how the failure propagated.",
        titlePattern: "<The fault>",
        example: "One missing default",
        points: ["One bad value", "Every payment provider off"],
        readAlone: "A missing default let one bad value disable every payment provider",
        guidance: "Zoom into the failing component from a system overview.",
        move: "zoom"
      },
      {
        role: "problem",
        purpose: "Why it wasn't caught: testing, detection and response gaps.",
        titlePattern: "Why didn't <safeguard> catch it?",
        example: "Why didn't canary catch it?",
        points: ["Config pushes skipped canary", "All 14 regions at once"],
        readAlone: "Config changes skipped canary, so the bad value reached all 14 regions at once",
        guidance: "Ask why the safeguards missed it, not who pushed the change."
      },
      {
        role: "plan",
        purpose: "Action items: prevent, detect, mitigate, each with owner and date.",
        titlePattern: "<N> fixes by <date>",
        example: "Three fixes by June",
        points: ["Canary config pushes", "Schema defaults", "Faster rollback"],
        readAlone: "Three fixes: canary config pushes, schema defaults and faster rollback by June",
        guidance: "Fewer, owned, dated actions beat a long list nobody tracks."
      },
      {
        role: "ask",
        purpose: "The prioritisation or help the fixes need.",
        titlePattern: "Prioritise <fix> in <cycle>",
        example: "Prioritise canary work in Q3",
        points: ["Release Engineering owns it"],
        readAlone: "Prioritise the canary work in Q3 planning so Release Engineering owns it",
        guidance: "Action items without an ask for capacity tend to slip."
      }
    ]
  },
  {
    id: "review-highlights",
    name: "Quarterly / performance review highlights",
    use: "Your or your team's period in review: impact, not activity.",
    slides: { min: 5, max: 8 },
    minutes: { min: 5, max: 10 },
    answerFirst: !0,
    remember: "Two or three outcomes with numbers, what other teams can now do, and the one ask.",
    beats: [
      {
        role: "answer",
        purpose: "Headline impact for the period: outcomes, not tasks.",
        titlePattern: "<Outcome with its size>",
        example: "A third fewer payment failures",
        points: ["Two launches unblocked"],
        readAlone: "Payment failures fell by a third this half, and two launches were unblocked",
        guidance: "If a reviewer reads one slide, this is it."
      },
      {
        role: "evidence",
        purpose: "One outcome per slide: result, baseline, source, and your part in it.",
        titlePattern: "<Metric>: <before> \u2192 <after>",
        example: "Failed payments: 3% \u2192 2%",
        points: ["Since smarter retries shipped", "Share of all attempts"],
        readAlone: "Failed payments went from 3% to 2% of attempts after smarter retries shipped",
        guidance: "Say what you did versus what the team did. Credit others by name.",
        repeatable: !0
      },
      {
        role: "evidence",
        purpose: "Leverage: what others can do now because of the work.",
        titlePattern: "<Who>, <how fast>",
        example: "Two teams, three weeks",
        points: ["Launched on the new API", "Without our help"],
        readAlone: "Two product teams launched on the new API in three weeks, without our help",
        guidance: "Multipliers are what reviewers look for at senior levels."
      },
      {
        role: "problem",
        purpose: "What didn't land, and what changed because of it.",
        titlePattern: "<Work> slipped <duration>",
        example: "Fraud rules slipped 3 months",
        points: ["Now: rules ship behind flags"],
        readAlone: "The fraud-rule rewrite slipped three months, so rules now ship behind flags",
        guidance: "One honest miss makes the wins believable.",
        optional: !0
      },
      {
        role: "plan",
        purpose: "Next period's bets, tied to the org's goals.",
        titlePattern: "Next <period>: <bet>",
        example: "Next half: halve payout latency",
        points: ["For instant withdrawals"],
        readAlone: "Next half: halve payout latency to support instant withdrawals",
        guidance: "Link each bet to a goal your leadership already owns."
      },
      {
        role: "ask",
        purpose: "The support you need: scope, headcount, sponsorship.",
        titlePattern: "<Support> by <date>",
        example: "One more engineer by July",
        points: ["Payments director to approve"],
        readAlone: "We need the payments director to approve one more engineer by July",
        guidance: "A review without an ask leaves your growth to someone else's memory."
      }
    ]
  }
];
function getStorylineTemplate(id) {
  const found = STORYLINE_TEMPLATES.find((t) => t.id === id);
  if (!found) throw new Error(`Unknown storyline template: ${id}`);
  return found;
}
function templateOutline(template, { mode = "presented" } = {}) {
  const t = typeof template == "string" ? getStorylineTemplate(template) : template;
  return t.beats.map(
    (beat, i) => mode === "presented" ? { id: `${t.id}-${i + 1}`, title: beat.example, role: beat.role, points: beat.points } : { id: `${t.id}-${i + 1}`, title: beat.readAlone, role: beat.role }
  );
}
var WORDS_PER_MINUTE = 135, LINT_RULES = {
  "deck-empty": { severity: "error", check: "The deck has at least one slide." },
  "duplicate-id": { severity: "error", check: "Slide IDs are unique (they appear in URLs and presenter sync)." },
  "title-present": { severity: "error", check: "Every slide has a title." },
  "title-claim": {
    severity: "error",
    check: "Presented: a content slide's title is a short verdict the speaker can say ('Crashes down by two thirds', 'Start time: 0.2 s slower'); a bare topic label ('Crash rate') warns except on a cover, section, mechanism, demo or appendix slide, and a word that names the slide's kind ('Background', 'Results', 'Next steps') warns everywhere. Read-alone: the title states a claim of three or more words, not a topic label."
  },
  "title-length": {
    severity: "warn",
    check: `Presented: aim for ${PRESENTED_TITLE_AIM.join("\u2013")} words; the check stops at ${TITLE_WORDS.presented}. A spoken verdict, never a sentence to read out. Read-alone: at most ${TITLE_WORDS["read-alone"]} words.`
  },
  "title-specific": {
    severity: "warn",
    check: "An answer, evidence, problem or recommendation slide quantifies its claim, in the title or (presented) a point: a number that isn't a date or a version, a multiple or fraction ('twice', 'a third'), a number word with a unit ('three weeks', 'one engineer'), or a comparison of two quantities ('from 40 to 6 minutes'). A plan title carries a date or a number. A bare count ('two teams', 'one big improvement'), 'no regressions', adjectives and names don't count."
  },
  "one-idea": { severity: "tip", check: "The title is one sentence: one idea per slide." },
  "notes-present": {
    severity: "warn",
    check: "Every presented slide has speaker notes: cues when presented, a talk track when read alone."
  },
  "number-source": {
    severity: "tip",
    check: "A number in a title or a point names its source in the notes: a named artifact ('the search latency dashboard', 'load test 12', 'the Q3 user survey') or a URL, with no hedge ('trust me', 'someone mentioned', 'said so'); or in the slide's `source`."
  },
  "roles-missing": {
    severity: "warn",
    check: "Slides are tagged with roles. Without them, roles are inferred from the titles and only the answer-first and closing-ask checks run."
  },
  "answer-first": {
    severity: "error",
    check: "The answer or recommendation appears within the first three content slides."
  },
  "outcome-first": {
    severity: "tip",
    check: "Slide one names the business outcome (faster, cheaper, safer, by how much), not the system that produced it."
  },
  "closing-ask": { severity: "error", check: "The last presented slide is an ask." },
  "ask-concrete": {
    severity: "warn",
    check: "The ask names a decision or action, an owner (a team or role such as 'platform leads', 'the payments team', 'VP Eng' or an @handle; not 'we', 'the team', a bare name, 'owner TBD' or 'lead' as a verb) and a firm calendar date ('next quarter', 'Monday-ish' and 'next Monday maybe' are not)."
  },
  "role-repeat": {
    severity: "warn",
    check: "No two adjacent slides share a role, except evidence, mechanism, demo and appendix."
  },
  "deck-length": { severity: "warn", check: "About one to two minutes per presented slide." },
  "talk-time": {
    severity: "warn",
    check: "The notes fit the time budget at 135 words a minute. Read-alone decks' talk tracks also cover at least half of it (the minutes given, else the template's shortest length, capped at one minute per presented slide); a presented deck's cues aren't timed."
  },
  "template-beats": {
    severity: "warn",
    check: "With a template, every beat it requires has a slide in that role: a decision request has its options, a postmortem its plan."
  },
  "slot-budget": {
    severity: "warn",
    check: "Every slot the slide declares as data (title, eyebrow, headline lines, lede, body points, and archetype slots such as quote, value, owner and date) fits its text budget in SLOT_BUDGETS: an eyebrow is one to four words, a lede one sentence, a headline at most two lines, a body point a fragment of at most 8 words on one line and at most four a slide, a label no sentence."
  },
  "notes-cues": {
    severity: "warn",
    check: `Presented: each slide's \`say\` is cues, not a script: at most ${NOTE_CUE_WORDS} words (why it matters, the so-what, the trade-off), with the bridge in \`next\`. A \`say\` of stage directions only ('Point at the 9', 'Walk the figure') warns; a stage direction beside content is a tip to move it to \`delivery\`.`
  },
  "notes-echo": {
    severity: "warn",
    check: "Presented: a slide's notes add what the slide can't hold (why it matters, the so-what for this audience, the trade-off if the answer is no, the bridge), reasoned from the given facts. Notes whose content words are mostly (55% or more) already on the slide warn; source lines don't count."
  },
  "ask-scope": {
    severity: "warn",
    check: "Presented: the ask slide itself says what is approved or done (a decision verb with its object: 'approve Spanish and French', not 'approve by 15 January') and, when another slide states a cost, what it costs (a quantity that isn't a date: 'one engineer, about three weeks', or 'no extra cost')."
  },
  "slide-shape": {
    severity: "warn",
    check: "The deck doesn't repeat one shape on every slide: not eyebrow + headline + lede throughout, and (presented) not the same title form throughout ('Topic: verdict' or a full sentence on every slide). Mix labels, verdicts and the occasional question."
  },
  "ai-tells": {
    severity: "warn",
    check: "No templated rhetoric: a 'X, not Y' contrast or an appended comparison ('\u2026, twice as fast as March') on more than one slide warns; a semicolon joining two clauses in a title, lede or point is a tip."
  },
  "causal-claim": {
    severity: "warn",
    check: "A deck that shows a before/after comparison ('61.2% \u2192 63.0%', 'was 40', 'Sep vs Oct') claims no cause from it: a cause verb ('lifted', 'cut', 'drove', 'because') in a title, lede or point warns outside mechanism, plan and ask slides (say 'after', 'since', 'went from\u2026 to'). A tip when nothing on the slides, notes or source says once that the numbers come from two windows, before and after."
  }
}, MAX_TITLE_WORDS = TITLE_WORDS["read-alone"], TOPIC_LABELS = /* @__PURE__ */ new Set([
  "about me",
  "action items",
  "agenda",
  "alternatives",
  "appendix",
  "approach",
  "architecture",
  "background",
  "budget",
  "challenges",
  "conclusion",
  "conclusions",
  "context",
  "cost",
  "costs",
  "data",
  "deep dive",
  "demo",
  "design",
  "executive summary",
  "faq",
  "findings",
  "goals",
  "highlights",
  "how it works",
  "impact",
  "intro",
  "introduction",
  "issues",
  "key takeaways",
  "kpis",
  "learnings",
  "lessons learned",
  "live demo",
  "metrics",
  "motivation",
  "next",
  "next steps",
  "objectives",
  "options",
  "overview",
  "plan",
  "problem",
  "problem statement",
  "progress",
  "q&a",
  "q and a",
  "questions",
  "recap",
  "recommendation",
  "recommendations",
  "requirements",
  "results",
  "risks",
  "risks and mitigations",
  "roadmap",
  "root cause",
  "scope",
  "solution",
  "status",
  "status update",
  "success metrics",
  "summary",
  "system architecture",
  "takeaways",
  "team",
  "thank you",
  "thanks",
  "timeline",
  "trade-offs",
  "tradeoffs",
  "update",
  "what's next",
  "whats next",
  "why",
  "why now"
]), MONTH = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?", WEEKDAY = "mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?", capitalised = (alternatives) => alternatives.replace(/(^|\|)([a-z])/g, (_, bar, c) => bar + c.toUpperCase()), DATE_RE = /* @__PURE__ */ new RegExp(
  /* @__PURE__ */ [
    // Capitalised, so "may", "sat" and "wed" as ordinary words don't count as dates.
    `\\b(?:${/* @__PURE__ */ capitalised(MONTH)})\\b`,
    `\\b(?:${/* @__PURE__ */ capitalised(WEEKDAY)})\\b`,
    "\\b\\d{4}-\\d{2}-\\d{2}\\b",
    "\\b\\d{1,2}/\\d{1,2}\\b",
    "\\b(?:FY\\s?'?\\d{2,4}\\s?)?[QH][1-4]\\b",
    "\\b(?:[Tt]oday|[Tt]omorrow|[Tt]onight|EOD|eod)\\b"
  ].join("|")
), RELATIVE_DATE_RE = /\b(?:(?:this|next|coming|following) (?:week|month|quarter|half|sprint|year|cycle)|end of (?:the )?(?:week|month|quarter|half|year)|soon|asap|going forward|in the future|over time|eventually|later this year)\b/i, DECISION_RE = /\b(?:approve|approves|decide|decision|agree|choose|pick|sign(?:s)? off|fund|staff|prioriti[sz]e|review|commit|allocate|assign|adopt|join|try|confirm|accept|enable|switch|turn on|send|share|sponsor|support|unblock|escalate|ship|green-?light|vote|nominate|give|grant|lend|provide|attend|book|hire|move|freeze|pause|stop|start|own)\b/i, OWNER_ROLE_RE = /\b(?:manager|managers|director|directors|head of|committee|board|council|on-call|architect|architects|approver|approvers|reviewer|reviewers)\b|(?:^|[\s(])@\w/i, QUALIFIED_OWNER_RE = /([\p{L}][\p{L}'’-]*)\s+(?:lead|leads|owner|owners|sponsor|sponsors|chair)\b(?![\s:,–—-]*(?:TBD|TBC|TBA|tbd|to be (?:decided|confirmed|named|agreed)|unknown|unassigned|\?))/gu, NOT_A_QUALIFIER = /* @__PURE__ */ new Set(
  /* @__PURE__ */ "i we you they he she it me us them this that these those which who whom what the a an our your their my his her its will would can could should shall may might must to and or but then also please not never always just do does did let lets let's help who'll we'll i'll you'll they'll whoever someone somebody anyone nobody no".split(" ")
), OWNER_ACRONYM_RE = /\b(?:VPs?|SVPs?|EVPs?|CEO|CTO|CFO|COO|CPO|CIO|CISO|PMs?|EMs?|TLs?|TPMs?|SREs?)\b/, NAMED_GROUP_RE = /\b(?!the\b|our\b|my\b|your\b|this\b|that\b|a\b|whole\b|entire\b|each\b|every\b|any\b|other\b|same\b|new\b)[\p{L}-]+ (?:team|teams|org|group|squad|guild|committee)\b/iu, NAMED_OWNS_RE = /\b\p{Lu}[\p{L}-]*(?: \p{Lu}[\p{L}-]*)* (?:owns|will own)\b/u, HEDGED_DATE_RE = /-?\bish\b|\b(?:maybe|perhaps|probably|possibly|hopefully|tentatively|roughly|approximately|sometime|some time|or so|give or take|if possible|ideally|TBD|TBC|TBA|tbd|tbc)\b/i, NUM_WORD = "one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|dozen", UNIT = "ms|milliseconds?|seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|quarters?|years?|sprints?|percent|per cent|percentage points?|points?|pts|times|dollars|cents|euros|pounds|[KMGT]B|engineers?|engineer-(?:days|weeks|months)|people|persons?|hires?|headcount|FTEs?", MULTIPLE_RE = /\b(?:twice|half|halve[ds]?|halving|double[ds]?|doubling|triple[ds]?|tripling|quadrupled|tenfold|[a-z]+-fold|a third|thirds|two-thirds|a quarter|a fifth|a tenth)\b/i, numberUnitSource = () => `\\b(?:${NUM_WORD})(?:[\\s-]+(?:more|fewer|extra|full|whole|additional|business|working|calendar))?[\\s-]+(?:${UNIT})\\b`, NUMBER_UNIT_RE = /* @__PURE__ */ new RegExp(/* @__PURE__ */ numberUnitSource(), "i"), numberComparisonSource = () => `\\b(?:${NUM_WORD}|\\d[\\d,.]*)\\b[^.;:!?]{0,40}?\\b(?:not|instead of|rather than|vs\\.?|versus|against|down from|up from|from|to|of|in|out of)\\s+(?:about\\s+|around\\s+|a\\s+|the\\s+|every\\s+)?(?:${NUM_WORD})\\b`, NUMBER_COMPARISON_RE = /* @__PURE__ */ new RegExp(/* @__PURE__ */ numberComparisonSource(), "i"), OUTCOME_RE = /\b(?:faster|slower|cheaper|safer|fewer|more|less|cut|cuts|saved?|saves|saving|grew|grow|fell|fall|rose|raised?|reduced?|reduces|improved?|improves|doubled?|halved?|ended|ends|stops?|stopped|prevents?|unblock(?:s|ed)?|launch(?:es|ed)?|ship(?:s|ped)?|on track|at risk|done|delivered|won|lost|missed|recovered|restored)\b/i, SOURCE_KIND_RE = /^(?:dashboards?|quer(?:y|ies)|tests?|surveys?|reports?|benchmarks?|logs?|experiments?|traces?|telemetry|studies|study|forecasts?|trackers?|ledgers?|notebooks?|spreadsheets?)$/i, SOURCE_PHRASE_RE = /\b(?:management|finance|financial) accounts\b|\b(?:cost|capacity|pricing|financial|forecast) model\b|https?:\/\/|\bwww\.\w/i, HEDGED_SOURCE_RE = /\b(?:trust me|someone|somebody|said so|i think|i believe|i heard|i guess|heard|mentioned|rumou?rs?|anecdotal(?:ly)?|ballpark|eyeball(?:ed)?|gut feel(?:ing)?|from memory|my laptop|off the top of my head|guess(?:ed|timate)?|ran (?:it )?once|once on staging)\b/i, SOURCE_MODIFIED_RE = /^(?:chat|channel|thread|meeting|call|conversation|discussion|rumou?r|gossip|screenshot|people|team|owner)$/i, SOURCE_NAME_AFTER_RE = /^(?:suite|suites|run|runs|notebook|sheet|page|tab|panel|export|entry|row|link|doc|id)$/i, SOURCE_STOP = /* @__PURE__ */ new Set(
  /* @__PURE__ */ "i we you they he she it me us them this that these those which who what the a an our your their my his her its some any one per from in on at of by for to with and or but see source sources is was were are be been said says ran run did do so just once maybe probably trust according".split(" ")
);
function namedSource(text) {
  return SOURCE_PHRASE_RE.test(text) ? !0 : text.split(/(?<!\d)[.;!?](?!\d)|\n/).some((sentence) => {
    if (HEDGED_SOURCE_RE.test(sentence)) return !1;
    const words = sentence.split(/[\s,:()“”"]+/).filter(Boolean).map((w) => w.replace(/['’]s$/, ""));
    return words.some((word, i) => {
      if (!SOURCE_KIND_RE.test(word)) return !1;
      const before = words[i - 1], after = words[i + 1];
      if (after && SOURCE_MODIFIED_RE.test(after)) return !1;
      const namedBefore = !!(before && /^[\p{L}\p{N}]/u.test(before) && !SOURCE_STOP.has(before.toLowerCase())), namedAfter = !!(after && (/\d/.test(after) || /^\p{Lu}/u.test(after) && after !== "I" || SOURCE_NAME_AFTER_RE.test(after)));
      return namedBefore || namedAfter;
    });
  });
}
var TOPIC_OPENING_RE = /^(?:overview of|an overview of|introduction to|intro to|update on|an update on|status\b|some of|how\b[^.;:?!]*\bworks?\b|thanks\b|thank you\b|any questions\b|questions\b)/i;
function topicOpening(title) {
  const m = title.match(TOPIC_OPENING_RE)?.[0] ?? "";
  return /^how\b/i.test(m) ? "How \u2026 works" : `${m}\u2026`;
}
var QUESTIONS_SLIDE_RE = /^(?:any |final |your )?(?:questions?|q ?& ?a|q and a|thanks?|thank you|discussion)\b/i, PLAN_TITLE_RE = /^(?:next steps?|what's next|whats next|roadmap|the plan|plan)\b/i;
function wordsOf(text) {
  return text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.%,&/-]*/gu) ?? [];
}
function headlineOf(slide) {
  return (slide.headline ?? slide.title ?? "").trim();
}
function sayOf(notes) {
  return notes ? (typeof notes == "string" ? notes : notes.say).trim() : "";
}
function notesText(notes) {
  return notes ? typeof notes == "string" ? notes : [notes.say, notes.delivery, notes.next ?? ""].join(" ") : "";
}
function normaliseLabel(text) {
  return text.toLowerCase().replace(/[’]/g, "'").replace(/[^\p{L}\p{N}&' -]+/gu, " ").replace(/\s+/g, " ").trim();
}
function edgeLabel(phrase) {
  const words = phrase.split(" ");
  for (let n = Math.min(4, words.length); n >= 1; n--) {
    const head = words.slice(0, n).join(" "), tail = words.slice(-n).join(" ");
    if (TOPIC_LABELS.has(head)) return head;
    if (TOPIC_LABELS.has(tail)) return tail;
  }
}
function hasClaimNumber(text) {
  const stripped = text.replace(new RegExp(String.raw`\b\d{1,2}(?:st|nd|rd|th)?\s+(?:${MONTH})\b`, "gi"), " ").replace(new RegExp(String.raw`\b(?:${MONTH})\s+\d{1,2}(?:st|nd|rd|th)?\b`, "gi"), " ").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ").replace(/\b[QH][1-4](?:\s*(?:FY)?'?\d{2,4})?\b/gi, " ").replace(/\bFY\s?'?\d{2,4}\b/gi, " ").replace(/\b(?:19|20)\d{2}\b/g, " ").replace(/\bv\d+(?:\.\d+)*\b/gi, " ").replace(
    /\b\p{Lu}[\p{L}]*\s+\d+(?:\.\d+)*\b(?!\s*(?:%|[x×]\b|ms\b|of\b|to\b|in\b|out of\b|per\b|vs\b|versus\b|more\b|fewer\b|less\b|times\b|(?!(?:is|was|has|does|this|its|us)\b)\p{L}{2,}s\b))/gu,
    " "
  ).replace(/\b(?:p|sev-?)\d\b/gi, " ").replace(/\b\d{1,2}:\d{2}\b/g, " ");
  return /\d/.test(stripped);
}
function hasOwner(text) {
  return Array.from(text.matchAll(QUALIFIED_OWNER_RE)).some((m) => !NOT_A_QUALIFIER.has(m[1].toLowerCase())) || OWNER_ROLE_RE.test(text) || OWNER_ACRONYM_RE.test(text) || NAMED_GROUP_RE.test(text) || NAMED_OWNS_RE.test(text);
}
function hasFirmDate(text) {
  return text.split(/[,;!?()\n—–]|\.(?!\d)/).some((clause) => DATE_RE.test(clause) && !HEDGED_DATE_RE.test(clause));
}
function isSpecific(text) {
  return hasClaimNumber(text) || MULTIPLE_RE.test(text) || NUMBER_UNIT_RE.test(text) || NUMBER_COMPARISON_RE.test(text);
}
function inferRoles(slides) {
  return slides.map((slide, i) => {
    const text = headlineOf(slide);
    if (i === 0) return isSpecific(text) || OUTCOME_RE.test(text) ? "answer" : "cover";
    if (PLAN_TITLE_RE.test(text)) return "plan";
    if (i === slides.length - 1 && !QUESTIONS_SLIDE_RE.test(text) && DECISION_RE.test(text) && (hasOwner(text) || hasFirmDate(text)))
      return "ask";
  });
}
function titleForm(title) {
  const t = title.trim();
  return /\?["”’)]?$/.test(t) ? "question" : wordsOf(t).length > 6 ? "sentence" : /^[^:]{1,40}:\s+\S/.test(t) ? "colon" : "short";
}
var NOT_CONTRAST_RE = /,\s+not\s+(?:a\s+|an\s+|the\s+)?[\p{L}\p{N}]|\bnot\b[^,.;:!?]{1,40},\s+but\b/iu, COMPARISON_KICKER_RE = /,\s+(?:(?:twice|half|three times|four times|\d+(?:\.\d+)?\s*[x×]|\d+(?:\.\d+)?\s+times)\s+(?:as\s+\p{L}+\s+as|\p{L}+er\s+than)|\p{L}+er\s+than)\b/iu, SEMICOLON_CLAUSES_RE = /\S\s*;\s+\p{L}/u, BEFORE_AFTER_RE = /\d[^→]*(?:→|->)\s*[~≈]?\d|\bfrom\s+(?:about\s+|~)?\d[^,;]*?\bto\s+(?:about\s+|~)?\d|\bwas\s+(?:about\s+|~)?\d|\d[^,;]*\bvs\.?\s|\bbefore\b[^,;]*\bafter\b/i, CAUSAL_RE = /\b(?:lift(?:s|ed)?|boost(?:s|ed)?|dr(?:ove|ives|iven)|cut(?:s)?|slash(?:es|ed)?|caused|led to|leads to|resulted in|results in|because|thanks to|due to|delivered)\b/i, NOT_A_TEST_RE = /before[\s/-]*(?:and[\s-]*)?after|not\s+(?:a\s+)?(?:controlled\s+|a\/b\s+)?test|not proof|correlat|two windows/i, STAGE_DIRECTION_RE = /^(?:point(?:\s+(?:at|to))?|walk(?:\s+(?:through|the))?|pause|click|gesture|show|look\s+at|wait|advance|turn\s+to|go\s+to|hold|let\s+it|read\s+out|trace)\b/i, VERB_RE = /\b(?:is|are|was|were|be|been|am|has|have|had|do|does|did|can|could|will|would|shall|should|may|might|must|won't|can't|isn't|aren't|wasn't|weren't|don't|doesn't|didn't|hasn't|haven't|got|gets|get|goes|went|came|comes|fell|falls|rose|rises|grew|grows|cut|cuts|took|takes|made|makes|kept|keeps|held|holds|ran|runs|won|wins|lost|loses|beat|beats|left|leaves|stays|needs|need|costs|shows|says|means|works|adds|drops|lands|hits|saves|ships|ends|stops|slips|slip|breaks|fails|moves|doubles|halves|applies|apply|drains|refills|decides|syncs|serves|catches|caught|missed|misses|pays|buys|bought|brings|brought|lets|helps|returns|reaches|matters|wait|waits|take|resize|resizes|uses|use|blocks|sits|lives)\b/i, NOT_PAST_RE = /^(?:hundred|speed|seed|feed|breed|bleed|greed|embed|shed|bed|red|need)$/i;
function isLabelTitle(title) {
  const t = title.trim();
  return isSpecific(t) || hasFirmDate(t) || /[:→]|->/.test(t) || VERB_RE.test(t) || DECISION_RE.test(wordsOf(t)[0] ?? "") ? !1 : !wordsOf(t).some((w) => /^\p{L}{3,}ed$/u.test(w) && !NOT_PAST_RE.test(w));
}
var ECHO_STOP = /* @__PURE__ */ new Set(
  /* @__PURE__ */ "a an the and or but nor so yet of to in on at for by with from as into onto over under up down out off per via vs is are was were be been being am it its it's this that these those there here then than also only just very too i we you they he she me us them our your their my his her who what which when where why how all any each both do does did done has have had will would can could should shall may might must not no yes get gets got say says said mean means still now more most less about around plus such s they've we've you've it's that's there's isn't aren't wasn't weren't don't doesn't didn't won't can't we're they're you're i'm let's".split(" ")
), echoRoot = (word) => {
  const w = word.toLowerCase().replace(/['’]s$/, "").replace(/[.,%]+$/, "");
  return w.length > 5 ? w.slice(0, 5) : w.replace(/s$/, "");
};
function contentRoots(text) {
  return wordsOf(text.replace(/[-–—/]/g, " ")).map(echoRoot).filter((w) => w && !ECHO_STOP.has(w));
}
function notesEcho(slide) {
  const said = sayOf(slide.notes).split(/\n+/).filter((line) => !/^\s*(?:[-•*]\s*)?sources?\b/i.test(line)).join(" "), roots = contentRoots(said);
  if (!roots.length) return { share: 0, words: 0 };
  const shown = new Set(
    contentRoots(
      [
        headlineOf(slide),
        slide.lede ?? "",
        ...slide.points ?? [],
        ...Object.values(slide.slots ?? {}),
        slide.source ?? ""
      ].join(" ")
    )
  );
  return { share: roots.filter((w) => shown.has(w)).length / roots.length, words: roots.length };
}
var NO_OBJECT_RE = /^(?:by|before|on|until|till|at|from|in|this|that|it|now|today|tomorrow|tonight|soon|asap|please|here|\d|$)/i, ASK_FRAME_RE = /^(?:by|before|on|until|till|at|from|in|of|for|to|this|that|it|now|today|tomorrow|tonight|soon|asap|please|we|you|need|needs|your|our|the|a|an|so|and|or|yes|no|go|ahead|sign|off|approval|decision|deadline|ask|needed|required)$/i;
function hasAskObject(headline, shown) {
  const re = new RegExp(DECISION_RE.source, "gi");
  for (const m of shown.matchAll(re)) {
    const next = shown.slice((m.index ?? 0) + m[0].length).replace(/^\s*(?:off\s+on|off|on)?\s*/i, "").replace(/^(?:the|a|an|our|this|to)\s+/i, "").match(/^[\p{L}\p{N}][\p{L}\p{N}'’-]*/u)?.[0] ?? "";
    if (next && !NO_OBJECT_RE.test(next) && !DATE_RE.test(next)) return !0;
  }
  return wordsOf(headline).filter(
    (w) => !DECISION_RE.test(w) && !ASK_FRAME_RE.test(w) && !DATE_RE.test(w) && !/^\d/.test(w) && !hasOwner(w)
  ).length > 0;
}
var NO_COST_RE = /\b(?:no|zero|without)\s+(?:extra\s+|additional\s+|new\s+)?(?:cost|budget|spend|headcount|people|engineers?)\b|\bfree\b/i, MONEY_RE = /[$€£¥]\s?\d|\b\d[\d,.]*\s?(?:k|m|bn)\b/i;
function hasAskCost(text) {
  return isSpecific(text) || MONEY_RE.test(text) || NO_COST_RE.test(text);
}
var COST_WORD_RE = /\b(?:budget|spend|engineers?|engineer-(?:days|weeks|months)|headcount|FTEs?|hires?|people|contractors?|licen[cs]es?)\b|[$€£¥]\s?\d/i;
function statesCost(text) {
  return COST_WORD_RE.test(text) && hasAskCost(text);
}
function titledSlides(deck) {
  return deck.slides.filter((slide) => slide.role !== "appendix").map((slide) => ({ slide, headline: headlineOf(slide) })).filter(({ headline }) => headline);
}
var LABEL_ROLES = ["cover", "mechanism", "demo", "appendix"], labelAllowed = (deck, slide) => {
  const role = deck.roleAt(slide);
  return !!(role && LABEL_ROLES.includes(role) || slide.slots?.number !== void 0);
}, bodyText = (slide) => [...slide.points ?? [], ...Object.values(slide.slots ?? {})].filter(Boolean), wordCount = (text) => text.match(/\S+/g)?.length ?? 0, MAX_CUE_WORDS = NOTE_CUE_WORDS, COST_ROLES = ["answer", "option", "recommendation", "plan"], ECHO_SHARE = 0.55, ECHO_MIN_WORDS = 6, LINT_CHECKS = [
  {
    rule: "deck-empty",
    check: ({ slides }, report) => {
      slides.length === 0 && report("error", "The deck has no slides.");
    }
  },
  {
    rule: "duplicate-id",
    check: ({ slides }, report) => {
      const seen = /* @__PURE__ */ new Set();
      for (const slide of slides)
        seen.has(slide.id) && report("error", `Slide ID "${slide.id}" is used more than once.`, slide.id), seen.add(slide.id);
    }
  },
  {
    rule: "title-present",
    check: ({ slides }, report) => {
      for (const slide of slides)
        headlineOf(slide) || report(
          "error",
          "No title. Give it a short verdict the speaker can say (read-alone: the conclusion as a sentence).",
          slide.id
        );
    }
  },
  {
    rule: "title-claim",
    check: (deck, report) => {
      for (const { slide, headline } of titledSlides(deck)) {
        const words = wordsOf(headline), label = normaliseLabel(headline), soft = (s) => slide.role === "cover" ? "tip" : s;
        if (deck.mode === "presented") {
          if (TOPIC_LABELS.has(label))
            report(
              soft("warn"),
              `"${headline}" names the kind of slide, not its topic. Say the verdict ("Search: twice as fast since March").`,
              slide.id
            );
          else if (TOPIC_OPENING_RE.test(headline))
            report(soft("tip"), `"${headline}" opens like a topic ("${topicOpening(headline)}"). Say the verdict.`, slide.id);
          else {
            if (labelAllowed(deck, slide) || !isLabelTitle(headline)) continue;
            report(
              "warn",
              `"${headline}" is a topic label on a content slide. Say the verdict the speaker would say aloud ("Crashes down by two thirds", "Start time: 0.2 s slower"); keep bare labels for agenda and section slides.`,
              slide.id
            );
          }
          continue;
        }
        const prefix = headline.includes(":") ? normaliseLabel(headline.slice(0, headline.indexOf(":"))) : "", soften = soft;
        TOPIC_LABELS.has(label) ? report(
          soften("error"),
          `"${headline}" is a topic label. Say what the audience should conclude from this slide.`,
          slide.id
        ) : words.length < 3 ? report(soften("warn"), `"${headline}" is under three words; it reads as a label, not a claim.`, slide.id) : words.length <= 4 && edgeLabel(label) ? report(soften("warn"), `"${headline}" reads like a section label. State the finding instead.`, slide.id) : prefix && TOPIC_LABELS.has(prefix) && prefix !== "next" ? report(soften("tip"), `"${headline}" opens with a section label. Lead with the claim.`, slide.id) : TOPIC_OPENING_RE.test(headline) && report(
          soften("warn"),
          `"${headline}" opens like a topic ("${topicOpening(headline)}"), however long it runs. Say what the audience should conclude.`,
          slide.id
        );
      }
    }
  },
  {
    rule: "title-length",
    check: (deck, report) => {
      const max = TITLE_WORDS[deck.mode];
      for (const { slide, headline } of titledSlides(deck)) {
        const words = wordsOf(headline).length;
        words <= max || (deck.mode === "presented" ? report(
          "warn",
          `"${headline}" is ${words} words, a sentence to read out. Aim for a ${PRESENTED_TITLE_AIM.join("\u2013")} word verdict (the check stops at ${max}), put the numbers in the points and say the rest. (Sent without you? Lint it with mode "read-alone".)`,
          slide.id
        ) : report("warn", `Title is ${words} words; keep it to ${MAX_TITLE_WORDS} or move detail to the body.`, slide.id));
      }
    }
  },
  {
    rule: "title-specific",
    check: (deck, report) => {
      const presented = deck.mode === "presented";
      for (const { slide, headline } of titledSlides(deck)) {
        const texts = presented ? [headline, ...bodyText(slide)] : [headline], specific = texts.some(isSpecific);
        slide.role && QUANTIFIED_ROLES.includes(slide.role) && !specific ? report(
          "warn",
          presented ? `"${headline}" and its points could describe any quarter. Put the quantity on the slide, in the title or a point: the number with its unit, or the from\u2192to it moved; a bare count ("two teams") doesn't say how much.` : `"${headline}" could describe any quarter. Put the quantity in the title: the number with its unit, or the from\u2192to it moved; a bare count ("two teams") doesn't say how much.`,
          slide.id
        ) : slide.role === "plan" && !specific && !texts.some(hasFirmDate) && report("warn", `"${headline}" has no date and no number. Say when each milestone lands, or what it costs.`, slide.id);
      }
    }
  },
  {
    rule: "one-idea",
    check: (deck, report) => {
      for (const { slide, headline } of titledSlides(deck))
        /[.!?]["”’)]?\s+\S/.test(headline) && report("tip", "Title has more than one sentence. One idea per slide: split it or pick one.", slide.id);
    }
  },
  {
    // The template tell: the same three-part shape, or the same title form, on every slide.
    rule: "slide-shape",
    check: (deck, report) => {
      const content = titledSlides(deck).filter(({ slide }) => deck.roleAt(slide) !== "cover");
      if (content.length < 4) return;
      if (content.every(({ slide }) => slide.eyebrow && slide.lede)) {
        report(
          "warn",
          "Every slide has the same three parts: eyebrow, headline, lede. Drop the eyebrow and the lede by default; keep a lede only where a caveat must stay on screen."
        );
        return;
      }
      if (deck.mode !== "presented") return;
      const forms = content.map(({ headline }) => titleForm(headline));
      forms.every((f) => f === forms[0]) && (forms[0] === "colon" || forms[0] === "sentence") && report(
        "warn",
        forms[0] === "colon" ? 'Every title is "Topic: verdict". Mix the forms: a plain verdict ("Search got twice as fast"), a "Topic: value" pair, the occasional question.' : "Every title is a full sentence, so the deck reads as a script. Use short spoken verdicts, and say the full sentences aloud."
      );
    }
  },
  {
    // AI tells: any one is fine now and then; on slide after slide they read as generated.
    rule: "ai-tells",
    check: (deck, report) => {
      const slides = deck.slides.filter((s) => s.role !== "appendix"), linesOf = (s) => [headlineOf(s), s.lede ?? "", ...s.points ?? []].filter(Boolean);
      for (const [re, what, fix] of [
        [NOT_CONTRAST_RE, '"X, not Y" contrast', 'State the fact ("3 meetings \u2192 1") and say the contrast aloud if it matters'],
        [COMPARISON_KICKER_RE, "comparison bolted onto the claim", 'Give the baseline its own point ("March: 410 ms") or say it']
      ]) {
        const hits = slides.filter((s) => linesOf(s).some((l) => re.test(l)));
        hits.length > 1 && report("warn", `${hits.length} slides use a ${what} (${hits.map((s) => s.id).join(", ")}). ${fix}.`, hits[1].id);
      }
      for (const slide of slides) {
        const line = linesOf(slide).find((l) => SEMICOLON_CLAUSES_RE.test(l));
        line && report(
          "tip",
          `"${line}" balances two clauses on a semicolon. Make them two points, or keep one and say the other.`,
          slide.id
        );
      }
    }
  },
  {
    // A before/after of two windows shows what changed alongside the change, not that it caused it.
    rule: "causal-claim",
    check: (deck, report) => {
      const slides = deck.slides.filter((s) => s.role !== "appendix"), linesOf = (s) => [headlineOf(s), s.lede ?? "", ...s.points ?? []].filter(Boolean);
      if (!slides.some((s) => linesOf(s).some((l) => BEFORE_AFTER_RE.test(l)))) return;
      const exempt = ["mechanism", "plan", "ask"];
      for (const slide of slides) {
        if (exempt.includes(deck.roleAt(slide))) continue;
        const line = linesOf(slide).find((l) => CAUSAL_RE.test(l) && !NOT_A_TEST_RE.test(l));
        line && report(
          "warn",
          `"${line}" claims a cause from a before/after comparison. Say what went with it: "after", "since", "went from\u2026 to".`,
          slide.id
        );
      }
      !slides.some((s) => [...linesOf(s), notesText(s.notes), s.source ?? ""].some((t) => NOT_A_TEST_RE.test(t))) && slides.some((s) => sayOf(s.notes)) && report(
        "tip",
        `The deck compares before and after but never says so. Say it once, in a plain sentence in the evidence slide's notes: "this compares two windows, before and after".`
      );
    }
  },
  {
    rule: "slot-budget",
    check: ({ slides }, report) => {
      for (const slide of slides) {
        const declared = [
          ["title", slide.headline ? slide.title : void 0],
          ["eyebrow", slide.eyebrow],
          ["lede", slide.lede],
          ...(slide.points ?? []).map((p) => ["point", p]),
          ...Object.entries(slide.slots ?? {})
        ];
        (slide.points?.length ?? 0) > MAX_POINTS && report(
          "warn",
          `${slide.points.length} body points; keep it to ${MAX_POINTS}. Merge them, split the slide, or move the rest to the appendix.`,
          slide.id
        );
        const headline = headlineOf(slide);
        if (headline) {
          const b = SLOT_BUDGETS.headline, lines = slotLines(headline, b.charsPerLine);
          lines > b.maxLines && report(
            "warn",
            `The headline runs to about ${lines} lines at the slide's measure; keep it to ${b.maxLines}.`,
            slide.id
          );
        }
        for (const [slot, text] of declared) {
          if (text === void 0 || slot === "headline") continue;
          const problems = slotProblems(slot, text);
          problems.length && report("warn", `${slot[0].toUpperCase()}${slot.slice(1)} "${text}": ${problems.join("; ")}.`, slide.id);
        }
      }
    }
  },
  {
    rule: "notes-present",
    check: ({ presented }, report) => {
      for (const slide of presented)
        sayOf(slide.notes) || report(
          "warn",
          "No speaker notes. Cue what the slide can't hold: why it matters, what follows for this audience, the trade-off, and the bridge in `next`.",
          slide.id
        );
    }
  },
  {
    rule: "notes-cues",
    check: ({ presented, mode }, report) => {
      if (mode === "presented")
        for (const slide of presented) {
          const words = wordCount(sayOf(slide.notes));
          words > MAX_CUE_WORDS && report(
            "warn",
            `The notes run ${words} words, a script to recite. Cut them to a few short cue lines (why it matters, the so-what, the trade-off) and the bridge in \`next\`; you'll say it in your own words.`,
            slide.id
          );
          const lines = sayOf(slide.notes).split(/\n+|(?<=[.!?])\s+/).map((l) => l.trim()).filter(Boolean), directions = lines.filter((l) => STAGE_DIRECTION_RE.test(l));
          directions.length && directions.length === lines.length ? report(
            "warn",
            `The notes are only stage directions ("${directions[0]}"). Cue what the slide can't say: why the number matters to this room, what follows from it ("Desktop only, so mobile is still open").`,
            slide.id
          ) : directions.length && report(
            "tip",
            `"${directions[0]}" is a stage direction; move it to \`delivery\` and keep \`say\` for what to say.`,
            slide.id
          );
        }
    }
  },
  {
    rule: "notes-echo",
    check: ({ presented, mode }, report) => {
      if (mode === "presented")
        for (const slide of presented) {
          const { share, words } = notesEcho(slide);
          words < ECHO_MIN_WORDS || share < ECHO_SHARE || report(
            "warn",
            `The notes mostly repeat the slide (${Math.round(share * 100)}% of their words are on it). The room can read the slide; cue what it can't hold: why it matters to this audience, what follows from the number, the trade-off, and the bridge to the next slide. Reason from the given facts; add no new ones.`,
            slide.id
          );
        }
    }
  },
  {
    rule: "number-source",
    check: (deck, report) => {
      for (const { slide, headline } of titledSlides(deck))
        slide.role === "plan" || slide.role === "ask" || [headline, ...slide.points ?? []].some(hasClaimNumber) && (namedSource(notesText(slide.notes)) || slide.source && slide.source.trim() || report(
          "tip",
          `The slide has a number but no source. If the input names one, give the artifact ("the search latency dashboard", "load test 12", a URL) and its window in the notes, or set the slide's \`source\`. If it names none, state the number as given: never borrow another number's source, and don't announce the gap ("still to confirm"). Hearsay ("someone mentioned", "trust me") doesn't count as a source.`,
          slide.id
        ));
    }
  },
  {
    // Storyline checks need roles. An untagged deck gets roles read from its titles (slide one is
    // the cover or the answer, "Next steps" is the plan, a last slide asking for something is the
    // ask), so a deck of topic labels still hears that it has no answer and no ask.
    rule: "roles-missing",
    check: ({ inferred }, report) => {
      inferred && report(
        "warn",
        "No slide has a role. Roles were guessed from the titles for the answer-first and closing-ask checks; tag each slide's role for the rest."
      );
    }
  },
  {
    rule: "answer-first",
    check: ({ answerFirst, presented, roleAt, inferred, slides }, report) => {
      if (!answerFirst) return;
      const content = presented.filter((s) => roleAt(s) !== "cover"), at = content.findIndex((s) => roleAt(s) === "answer" || roleAt(s) === "recommendation");
      at === -1 ? report(
        "error",
        inferred ? `No slide states the answer: "${headlineOf(slides[0])}" opens the deck without a conclusion. Put the result or recommendation first, with its number.` : "No slide states the answer or recommendation. Put the conclusion up front (role 'answer')."
      ) : at > 2 && report(
        "warn",
        `The answer arrives on content slide ${at + 1}. Move it into the first three; busy readers stop early.`,
        content[at].id
      );
    }
  },
  {
    rule: "outcome-first",
    check: ({ answerFirst, presented, mode }, report) => {
      const first = presented[0], text = first ? headlineOf(first) : "", points = first && mode === "presented" ? first.points ?? [] : [];
      answerFirst && first && text && !isSpecific(text) && !OUTCOME_RE.test(text) && !points.some(isSpecific) && report(
        "tip",
        "Slide one names the work, not the outcome. Say what got faster, cheaper or safer for the business, and by how much.",
        first.id
      );
    }
  },
  {
    rule: "closing-ask",
    check: ({ presented, asks, roleAt }, report) => {
      const last = presented[presented.length - 1], closesOnQuestions = last && QUESTIONS_SLIDE_RE.test(headlineOf(last));
      asks.length === 0 ? report(
        "error",
        closesOnQuestions ? `The deck closes on "${headlineOf(last)}", so the ask is missing. End on the decision or action you need, from whom, by when, and take questions with it on screen.` : "No ask. End with the decision or action you need, from whom, by when.",
        closesOnQuestions ? last.id : void 0
      ) : last && roleAt(last) !== "ask" && report("warn", "The deck doesn't end on the ask. Close on it so it's the last thing on screen.", last.id);
    }
  },
  {
    rule: "ask-concrete",
    check: ({ asks }, report) => {
      for (const ask of asks) {
        const text = [headlineOf(ask), ...bodyText(ask), notesText(ask.notes)].join(". "), missing = [];
        if (DECISION_RE.test(text) || missing.push("a decision or action verb"), hasOwner(text) || missing.push("an owner"), hasFirmDate(text) || missing.push("a date"), !missing.length) continue;
        const relative = text.match(RELATIVE_DATE_RE)?.[0], hedged = DATE_RE.test(text) && !relative, hints = [
          missing.includes("an owner") && `Name the team or role who acts ("platform leads", "the payments team", "VP Eng", an @handle); 'we', 'the team', a bare name and 'owner TBD' don't say whose it is.`,
          missing.includes("a date") && relative && `"${relative}" moves with the calendar; give a date such as 14 March.`,
          missing.includes("a date") && hedged && 'The date is hedged ("-ish", "maybe", "TBC"); commit to one.'
        ].filter(Boolean);
        report("warn", [`The ask is missing ${missing.join(", ")}.`, ...hints].join(" "), ask.id);
      }
    }
  },
  {
    rule: "ask-scope",
    check: ({ asks, presented, mode, roleAt }, report) => {
      if (mode !== "presented") return;
      const costed = presented.find(
        (s) => !asks.includes(s) && COST_ROLES.includes(roleAt(s)) && statesCost([headlineOf(s), ...bodyText(s)].join(". "))
      );
      for (const ask of asks) {
        const shown = [headlineOf(ask), ...bodyText(ask)].join(". "), missing = [
          !hasAskObject(headlineOf(ask), shown) && 'what is being approved or done ("approve Spanish and French", not "approve by 15 January")',
          costed && !hasAskCost(shown) && `what it costs: "${headlineOf(costed)}" states a cost, so put it on the ask in a few words, beside the decision it buys`
        ].filter(Boolean);
        missing.length && report("warn", `The ask slide doesn't say ${missing.join(", or ")}.`, ask.id);
      }
    }
  },
  {
    // Rhythm needs the author's roles; guesses would only echo the titles.
    rule: "role-repeat",
    check: ({ slides, inferred }, report) => {
      if (!inferred)
        for (let i = 1; i < slides.length; i++) {
          const prev = slides[i - 1].role, role = slides[i].role;
          if (!role || role !== prev || REPEATABLE_ROLES.includes(role)) continue;
          const message = role === "option" ? "Two option slides in a row. Compare the options side by side on one slide, on the same criteria." : `Two ${SLIDE_ROLES[role].label.toLowerCase()} slides in a row. Merge them, or give the second its own role.`;
          report("warn", message, slides[i].id);
        }
    }
  },
  {
    // A template's required beats: a decision request without its options slide has skipped a step.
    rule: "template-beats",
    check: ({ template, inferred, presented }, report) => {
      if (!template || inferred) return;
      const have = new Set(presented.map((s) => s.role)), missing = [...new Set(template.beats.filter((b) => !b.optional).map((b) => b.role))].filter((r) => !have.has(r));
      if (missing.length === 1) {
        const beat = template.beats.find((b) => b.role === missing[0]), label = SLIDE_ROLES[missing[0]].label.toLowerCase();
        report(
          "warn",
          `A ${template.name.toLowerCase()} needs ${/^[aeiou]/.test(label) ? "an" : "a"} ${label} slide (${beat.purpose.charAt(0).toLowerCase()}${beat.purpose.slice(1).replace(/\.$/, "")}), and no slide has role "${missing[0]}".`
        );
      } else missing.length > 1 && report(
        "warn",
        `A ${template.name.toLowerCase()} needs these beats, and no slide has their role: ${missing.map((r) => `"${r}"`).join(", ")}.`
      );
    }
  },
  {
    rule: "deck-length",
    check: ({ presented, options, template }, report) => {
      const count = presented.length;
      options.minutes !== void 0 && count > 0 ? count > options.minutes ? report(
        "warn",
        `${count} slides for ${options.minutes} minutes is under a minute each. Cut, merge, or move detail to the appendix.`
      ) : options.minutes / count > 2 && report(
        "tip",
        `${count} slides for ${options.minutes} minutes is over two minutes each. Fine for discussion; otherwise split a dense slide.`
      ) : template && (count < template.slides.min || count > template.slides.max) && report(
        "tip",
        `${count} presented slides; a ${template.name.toLowerCase()} usually runs ${template.slides.min}\u2013${template.slides.max}.`
      );
    }
  },
  {
    rule: "talk-time",
    check: ({ slides, presented, options, template, mode }, report) => {
      const budget = options.minutes ?? template?.minutes.max;
      if (budget === void 0) return;
      const seconds = talkSeconds(slides), floor = options.minutes ?? Math.min(template.minutes.min, Math.max(presented.length, 1));
      seconds > budget * 60 ? report(
        "warn",
        `The talk track runs about ${Math.round(seconds / 60)} minutes at ${WORDS_PER_MINUTE} words a minute, over the ${budget}-minute budget.`
      ) : mode === "read-alone" && seconds < floor * 30 && presented.every((s) => sayOf(s.notes)) && report(
        "warn",
        `The talk track covers about ${formatDuration(seconds)} of the ${floor}-minute budget, under half. Write what you'll say in full sentences; a forwarded deck and the speaker view's clock both read it.`
      );
    }
  }
];
function lintContext(slides, options) {
  const template = options.template ? getStorylineTemplate(options.template) : void 0, inferred = slides.some((s) => s.role) ? void 0 : inferRoles(slides), roleAt = (s) => inferred ? inferred[slides.indexOf(s)] : s.role, presented = slides.filter((s) => s.role !== "appendix");
  return {
    slides,
    options,
    mode: options.mode ?? "presented",
    template,
    answerFirst: options.answerFirst ?? template?.answerFirst ?? !0,
    inferred,
    roleAt,
    presented,
    asks: presented.filter((s) => roleAt(s) === "ask")
  };
}
function lintDeck(slides, options = {}) {
  const findings = [], deck = lintContext(slides, options);
  for (const { rule, check } of LINT_CHECKS)
    if (check(
      deck,
      (severity, message, slideId) => findings.push(slideId === void 0 ? { rule, severity, message } : { slideId, rule, severity, message })
    ), rule === "deck-empty" && findings.length) break;
  return findings;
}
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60), sec = Math.round(seconds % 60);
  return m ? `${m} min${sec ? ` ${sec} s` : ""}` : `${sec} s`;
}
function talkSeconds(slides) {
  const words = slides.filter((s) => s.role !== "appendix").reduce((sum, s) => sum + (sayOf(s.notes).match(/\S+/g)?.length ?? 0), 0);
  return Math.round(words / WORDS_PER_MINUTE * 60);
}
function storylineOf(slides) {
  return slides.map((slide, i) => {
    const entry = {
      number: i + 1,
      id: slide.id,
      title: headlineOf(slide),
      appendix: slide.role === "appendix"
    };
    return slide.role && (entry.role = slide.role, entry.roleLabel = SLIDE_ROLES[slide.role].label), entry;
  });
}
import { Bento, BentoCell } from "../deck/bento.js";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function starterDeck(template, { footer } = {}) {
  const t = getStorylineTemplate(template);
  return templateOutline(t).map((s, i) => {
    const beat = t.beats[i];
    return {
      id: s.id,
      title: s.title,
      headline: s.title,
      role: beat.role,
      points: beat.points,
      render: () => /* @__PURE__ */ jsxs2(Slide, { footer: footer ?? t.name, layout: "points", children: [
        /* @__PURE__ */ jsx2("h2", { className: "uipack-deck-heading", children: s.title }),
        /* @__PURE__ */ jsx2("ul", { className: "uipack-deck-points", children: beat.points.map((p) => /* @__PURE__ */ jsx2("li", { children: p }, p)) }),
        /* @__PURE__ */ jsxs2("p", { className: "uipack-deck-body uipack-deck-starter-note", children: [
          SLIDE_ROLES[beat.role].label,
          " \xB7 draft. Title: ",
          beat.titlePattern,
          ". ",
          beat.guidance
        ] })
      ] })
    };
  });
}
import { ConsultingSlide, Panel, Ref, SoWhat, Tracker } from "../deck/consulting/frame.js";
var MIN_TEXT_PX = 20, CX_TYPE = {
  min: MIN_TEXT_PX,
  tick: 20,
  label: 22,
  value: 22,
  callout: 22,
  quadrant: 20
};
function linearScale(domain, range) {
  const [d0, d1] = domain, [r0, r1] = range, span = d1 - d0, f = ((v) => span === 0 ? r0 : r0 + (v - d0) / span * (r1 - r0));
  return f.domain = [d0, d1], f.range = [r0, r1], f.invert = (px) => r1 === r0 ? d0 : d0 + (px - r0) / (r1 - r0) * span, f;
}
function niceStep(span, count = 5) {
  if (!(span > 0) || !Number.isFinite(span)) return 1;
  const raw = span / Math.max(1, count), mag = Math.pow(10, Math.floor(Math.log10(raw))), norm = raw / mag;
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
}
function niceTicks(min, max, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { domain: [0, 1], ticks: [0, 0.5, 1] };
  if (min === max) {
    const pad = Math.abs(min) || 1;
    min -= pad, max += pad;
  }
  min > max && ([min, max] = [max, min]);
  const span = max - min;
  if (!Number.isFinite(span)) return { domain: [min, max], ticks: [min, max] };
  const step = niceStep(span, count), lo = Math.floor(min / step + 1e-9) * step, hi = Math.ceil(max / step - 1e-9) * step, ticks = [], maxTicks = Math.max(1e3, Math.ceil(Math.max(1, count)) * 10);
  if (step > 0 && Number.isFinite(step) && Number.isFinite(lo) && Number.isFinite(hi))
    for (let v = lo, n = 0; v <= hi + step * 1e-6 && n < maxTicks; n++) {
      ticks.push(Number(v.toFixed(10)));
      const next = v + step;
      if (!(next > v)) break;
      v = next;
    }
  return { domain: [lo, hi], ticks };
}
function bandLayout(count, start, length, fill = 0.6, maxMark = 48) {
  if (count <= 0) return [];
  const size = length / count, mark = Math.max(1, Math.min(size * fill, maxMark));
  return Array.from({ length: count }, (_, index) => {
    const s = start + index * size;
    return { index, start: s, size, markStart: s + (size - mark) / 2, mark, centre: s + size / 2 };
  });
}
function waterfallBars(steps) {
  let level = 0;
  return steps.map((s) => {
    if (s.total) {
      const v = s.value ?? level;
      return level = v, { label: s.label, kind: "total", value: v, from: 0, to: v };
    }
    const d = s.value ?? 0, from = level;
    return level += d, { label: s.label, kind: d >= 0 ? "up" : "down", value: d, from, to: level };
  });
}
function stackSegments(values, percent = !1) {
  const clean = values.map((v) => Number.isFinite(v) && v > 0 ? v : 0), total = clean.reduce((a, b) => a + b, 0);
  let acc = 0;
  return clean.map((v, series) => {
    const share = total > 0 ? v / total : 0, len = percent ? share * 100 : v, seg = { series, value: values[series], from: acc, to: acc + len, share };
    return acc += len, seg;
  });
}
var harveyQuarters = (level) => Math.max(0, Math.min(4, Math.round(level)));
function harveyWedge(level, cx, cy, r) {
  const q = harveyQuarters(level);
  if (q === 0) return "";
  if (q === 4) return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const angle = q / 4 * Math.PI * 2, x = cx + r * Math.sin(angle), y = cy - r * Math.cos(angle), large = q > 2 ? 1 : 0;
  return `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${large} 1 ${round(x)} ${round(y)}Z`;
}
function bubbleRadius(size, maxSize, maxRadius, minRadius = 8) {
  return !(maxSize > 0) || !(size > 0) ? minRadius : Math.max(minRadius, Math.sqrt(size / maxSize) * maxRadius);
}
function barPath(orientation, base, end, crossStart, thickness, radius = 4) {
  const len = Math.abs(end - base), r = Math.max(0, Math.min(radius, len, thickness / 2)), dir = end >= base ? 1 : -1;
  if (orientation === "horizontal") {
    const y0 = crossStart, y1 = crossStart + thickness;
    return [
      `M${round(base)} ${round(y0)}`,
      `H${round(end - dir * r)}`,
      `Q${round(end)} ${round(y0)} ${round(end)} ${round(y0 + r)}`,
      `V${round(y1 - r)}`,
      `Q${round(end)} ${round(y1)} ${round(end - dir * r)} ${round(y1)}`,
      `H${round(base)}Z`
    ].join("");
  }
  const x0 = crossStart, x1 = crossStart + thickness;
  return [
    `M${round(x0)} ${round(base)}`,
    `V${round(end - dir * r)}`,
    `Q${round(x0)} ${round(end)} ${round(x0 + r)} ${round(end)}`,
    `H${round(x1 - r)}`,
    `Q${round(x1)} ${round(end)} ${round(x1)} ${round(end - dir * r)}`,
    `V${round(base)}Z`
  ].join("");
}
var round = (v) => Math.round(v * 100) / 100;
function textWidth(text, size, weight = 400) {
  let em = 0;
  for (const ch of text)
    /[0-9]/.test(ch) ? em += 0.58 : /[A-Z]/.test(ch) ? em += /[MW]/.test(ch) ? 0.86 : 0.66 : /[a-z]/.test(ch) ? em += /[mw]/.test(ch) ? 0.8 : /[iljtf]/.test(ch) ? 0.3 : 0.54 : ch === " " ? em += 0.27 : /[.,:;'’|!]/.test(ch) ? em += 0.28 : /[$%€£+−\-–—/()]/.test(ch) ? em += 0.6 : em += 0.62;
  return em * size * (weight === 600 ? 1.05 : 1);
}
function wrapToWidth(text, size, maxWidth, maxLines = 3) {
  const words = text.split(/\s+/).filter(Boolean), lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    line && textWidth(next, size) > maxWidth && lines.length < maxLines - 1 ? (lines.push(line), line = w) : line = next;
  }
  return line && lines.push(line), lines;
}
function spreadLabels(ys, gap, min = -1 / 0, max = 1 / 0) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y), placed = order.map((o) => Math.min(Math.max(o.y, min), max));
  for (let k = 1; k < placed.length; k++) placed[k] = Math.max(placed[k], placed[k - 1] + gap);
  const overflow = placed.length ? placed[placed.length - 1] - max : 0;
  if (overflow > 0) {
    placed[placed.length - 1] -= overflow;
    for (let k = placed.length - 2; k >= 0; k--) placed[k] = Math.min(placed[k], placed[k + 1] - gap);
  }
  const out = new Array(ys.length);
  return order.forEach((o, k) => out[o.i] = placed[k]), out;
}
function formatValue(value, options = {}) {
  const { decimals = 0, prefix = "", suffix = "", sign = !1, compact = !1 } = options;
  let v = Math.abs(value), unit2 = "";
  compact && (v >= 1e9 ? [v, unit2] = [v / 1e9, "B"] : v >= 1e6 ? [v, unit2] = [v / 1e6, "M"] : v >= 1e3 && ([v, unit2] = [v / 1e3, "K"]));
  const body = v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }), isZero = Number(body.replace(/,/g, "")) === 0;
  return `${value < 0 && !isZero ? "\u2212" : sign && !isZero ? "+" : ""}${prefix}${body}${unit2}${suffix}`;
}
var formatter = (options = {}) => (v) => formatValue(v, options);
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function annotationGeometry(point, at, text, maxWidth = 260, align = "start", size = CX_TYPE.callout) {
  const lines = wrapToWidth(text, size, maxWidth, 4), w = Math.max(...lines.map((l) => textWidth(l, size))), h = lines.length * size * 1.25, box = { x: align === "end" ? at.x - w : at.x, y: at.y, w, h }, gap = 10;
  let x1, y1;
  return point.x < box.x - gap ? (x1 = box.x - gap, y1 = Math.min(Math.max(point.y, box.y + size * 0.6), box.y + h - size * 0.6)) : point.x > box.x + w + gap ? (x1 = box.x + w + gap, y1 = Math.min(Math.max(point.y, box.y + size * 0.6), box.y + h - size * 0.6)) : (x1 = Math.min(Math.max(point.x, box.x), box.x + w), y1 = point.y < box.y ? box.y - gap : box.y + h + gap), { lines, box, leader: { x1, y1, x2: point.x, y2: point.y } };
}
function Annotation({ x, y, tx, ty, text, width = 260, align = "start" }) {
  const g = annotationGeometry({ x, y }, { x: tx, y: ty }, text, width, align), size = CX_TYPE.callout, textX = align === "end" ? g.box.x + g.box.w : g.box.x;
  return /* @__PURE__ */ jsxs3("g", { className: "uipack-cx-callout", children: [
    /* @__PURE__ */ jsx3("line", { className: "uipack-cx-callout__leader", x1: g.leader.x1, y1: g.leader.y1, x2: x, y2: y }),
    /* @__PURE__ */ jsx3("circle", { className: "uipack-cx-callout__ring", cx: x, cy: y, r: 9 }),
    /* @__PURE__ */ jsx3("circle", { className: "uipack-cx-callout__dot", cx: x, cy: y, r: 3.5 }),
    /* @__PURE__ */ jsx3(
      "text",
      {
        x: textX,
        y: g.box.y + size * 0.85,
        fontSize: size,
        textAnchor: align,
        className: "uipack-cx-t uipack-cx-callout__text uipack-cx-halo",
        children: g.lines.map((l, i) => /* @__PURE__ */ jsx3("tspan", { x: textX, dy: i === 0 ? 0 : size * 1.25, children: l }, i))
      }
    )
  ] });
}
import { BarChart } from "../deck/consulting/charts/BarChart.js";
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function Sparkline({ values, width = 132, height = 44 }) {
  if (values.length < 2) return null;
  const lo = Math.min(...values), hi = Math.max(...values), x = (i) => 6 + i / (values.length - 1) * (width - 12), y = linearScale(lo === hi ? [lo - 1, hi + 1] : [lo, hi], [height - 6, 6]), d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return /* @__PURE__ */ jsxs4("svg", { className: "uipack-cx-spark", width, height, viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx4("path", { className: "uipack-cx-spark__line", d }),
    /* @__PURE__ */ jsx4("circle", { className: "uipack-cx-spark__dot", cx: x(values.length - 1), cy: y(values[values.length - 1]), r: 5 })
  ] });
}
var Arrow = ({ direction }) => /* @__PURE__ */ jsxs4("svg", { className: "uipack-cx-delta__arrow", width: "18", height: "18", viewBox: "0 0 18 18", "aria-hidden": "true", children: [
  direction === "up" && /* @__PURE__ */ jsx4("path", { d: "M9 2 L16 14 H2 Z" }),
  direction === "down" && /* @__PURE__ */ jsx4("path", { d: "M9 16 L16 4 H2 Z" }),
  direction === "flat" && /* @__PURE__ */ jsx4("path", { d: "M2 7 H16 V11 H2 Z" })
] });
function KpiTiles({
  items,
  columns
}) {
  const per = Math.max(1, columns ?? items.length);
  return /* @__PURE__ */ jsx4("ul", { className: "uipack-cx-kpis", style: { gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` }, children: items.map((k, i) => /* @__PURE__ */ jsxs4(
    "li",
    {
      className: "uipack-cx-kpi",
      "data-highlight": k.highlight ? "" : void 0,
      "data-first-col": i % per === 0 ? "" : void 0,
      "data-last-col": i % per === per - 1 ? "" : void 0,
      "data-next-row": i >= per ? "" : void 0,
      children: [
        /* @__PURE__ */ jsx4("p", { className: "uipack-cx-kpi__label", children: k.label }),
        /* @__PURE__ */ jsxs4("div", { className: "uipack-cx-kpi__row", children: [
          /* @__PURE__ */ jsxs4("p", { className: "uipack-cx-kpi__value", children: [
            k.morphId ? /* @__PURE__ */ jsx4(Morph, { id: k.morphId, as: "span", children: k.value }) : /* @__PURE__ */ jsx4("span", { children: k.value }),
            k.unit && /* @__PURE__ */ jsx4("small", { children: k.unit })
          ] }),
          k.trend && /* @__PURE__ */ jsx4(Sparkline, { values: k.trend })
        ] }),
        k.delta && /* @__PURE__ */ jsxs4("p", { className: "uipack-cx-delta", "data-sentiment": k.delta.sentiment ?? "neutral", children: [
          /* @__PURE__ */ jsx4(Arrow, { direction: k.delta.direction }),
          /* @__PURE__ */ jsx4("b", { children: k.delta.text }),
          k.delta.period && /* @__PURE__ */ jsx4("span", { children: k.delta.period })
        ] }),
        k.note && /* @__PURE__ */ jsx4("p", { className: "uipack-cx-kpi__note", children: k.note })
      ]
    },
    k.label
  )) });
}
import { LineChart } from "../deck/consulting/charts/LineChart.js";
import { Matrix2x2 } from "../deck/consulting/charts/Matrix2x2.js";
import { StackedBar } from "../deck/consulting/charts/StackedBar.js";
import { Waterfall } from "../deck/consulting/charts/Waterfall.js";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
var LEVEL_WORDS = ["None", "Low", "Medium", "High", "Full"];
function HarveyBall({ level, size = 36, label }) {
  const q = harveyQuarters(level), r = size / 2 - 1.5, c = size / 2, decorative = label === "";
  return /* @__PURE__ */ jsxs5(
    "svg",
    {
      className: "uipack-cx-harvey",
      width: size,
      height: size,
      viewBox: `0 0 ${size} ${size}`,
      role: decorative ? void 0 : "img",
      "aria-label": decorative ? void 0 : label ?? `${LEVEL_WORDS[q]} (${q} of 4)`,
      "aria-hidden": decorative ? !0 : void 0,
      "data-level": q,
      children: [
        /* @__PURE__ */ jsx5("circle", { className: "uipack-cx-harvey__ring", cx: c, cy: c, r }),
        q > 0 && /* @__PURE__ */ jsx5("path", { className: "uipack-cx-harvey__fill", d: harveyWedge(q, c, c, r) })
      ]
    }
  );
}
function HarveyTable({
  columns,
  rows,
  corner = "Option",
  showKey = !0,
  keyNote = "Full ball = most favourable"
}) {
  return /* @__PURE__ */ jsxs5("div", { className: "uipack-cx-harvey-table", children: [
    /* @__PURE__ */ jsxs5("table", { children: [
      /* @__PURE__ */ jsxs5("colgroup", { children: [
        /* @__PURE__ */ jsx5("col", {}),
        columns.map((c) => /* @__PURE__ */ jsx5("col", { style: c.width ? { width: c.width } : void 0 }, c.key))
      ] }),
      /* @__PURE__ */ jsx5("thead", { children: /* @__PURE__ */ jsxs5("tr", { children: [
        /* @__PURE__ */ jsx5("th", { scope: "col", children: corner }),
        columns.map((c) => /* @__PURE__ */ jsx5("th", { scope: "col", "data-kind": c.kind ?? "harvey", children: c.label }, c.key))
      ] }) }),
      /* @__PURE__ */ jsx5("tbody", { children: rows.map((r, i) => /* @__PURE__ */ jsxs5("tr", { "data-highlight": r.highlight ? "" : void 0, children: [
        /* @__PURE__ */ jsxs5("th", { scope: "row", children: [
          /* @__PURE__ */ jsxs5("span", { className: "uipack-cx-harvey-table__name", children: [
            r.label,
            r.highlight && /* @__PURE__ */ jsx5("em", { children: r.tag ?? "Recommended" })
          ] }),
          r.detail && /* @__PURE__ */ jsx5("span", { className: "uipack-cx-harvey-table__detail", children: r.detail })
        ] }),
        columns.map((c) => {
          const v = r.cells[c.key];
          return /* @__PURE__ */ jsx5("td", { "data-kind": c.kind ?? "harvey", children: (c.kind ?? "harvey") === "harvey" && typeof v == "number" ? /* @__PURE__ */ jsx5(HarveyBall, { level: v }) : v }, c.key);
        })
      ] }, i)) })
    ] }),
    showKey && /* @__PURE__ */ jsxs5("p", { className: "uipack-cx-harvey-key", children: [
      LEVEL_WORDS.map((w, q) => /* @__PURE__ */ jsxs5("span", { children: [
        /* @__PURE__ */ jsx5(HarveyBall, { level: q, size: 24, label: "" }),
        w
      ] }, w)),
      keyNote && /* @__PURE__ */ jsx5("span", { className: "uipack-cx-harvey-key__note", children: keyNote })
    ] })
  ] });
}
export {
  Annotation,
  BLIND_SLATS,
  BarChart,
  Bento,
  BentoCell,
  Build,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  ConsultingSlide,
  CountUp,
  DeckPlayer,
  EndSlide,
  FactSlide,
  HarveyTable,
  KpiTiles,
  LINT_RULES,
  LetterReveal,
  LineChart,
  MIN_TEXT_PX,
  Matrix2x2,
  Morph,
  Panel,
  PointsSlide,
  Polyhedra,
  QuoteSlide,
  Ref,
  SLIDE_MOVES,
  SLOT_BUDGETS,
  SOLIDS,
  SOLID_NAMES,
  STORYLINE_TEMPLATES,
  SectionSlide,
  Slide,
  SlideThumbnail,
  SoWhat,
  Sparkline,
  StackedBar,
  TITLE_WORDS,
  Tracker,
  Waterfall,
  annotationGeometry,
  bandLayout,
  barPath,
  blindsClip,
  bubbleRadius,
  deckMotion,
  endSlide,
  factSlide,
  formatValue,
  formatter,
  harveyWedge,
  linearScale,
  lintDeck,
  niceTicks,
  pointsSlide,
  quoteSlide,
  scatter,
  sectionSlide,
  slotProblems,
  spreadLabels,
  stackSegments,
  starterDeck,
  storylineOf,
  templateOutline,
  waterfallBars,
  wrapToWidth
};
