// src/deck/budgets.ts
var TITLE_WORDS = { presented: 6, "read-alone": 14 };
var MAX_POINTS = 4;
var PRESENTED_TITLE_AIM = [2, 5];
var NOTE_CUE_WORDS = 60;
var SLOT_BUDGETS = {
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
};
var WORD_GUIDES = {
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
};
var slotWords = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
function slotSentences(text) {
  const t = text.trim();
  if (!t) return 0;
  const inner = t.match(/[.!?](?=\s+[A-Z“"])/g)?.length ?? 0;
  return inner + (/[.!?]["”)]?$/.test(t) ? 1 : 0);
}
function slotLines(text, charsPerLine) {
  let lines = 1;
  let used = 0;
  for (const word of text.trim().split(/\s+/)) {
    const need = used === 0 ? word.length : used + 1 + word.length;
    if (need > charsPerLine && used > 0) {
      lines++;
      used = word.length;
    } else used = need;
  }
  return lines;
}
function slotProblems(slot, text) {
  const b = SLOT_BUDGETS[slot];
  const words = slotWords(text).length;
  const out = [];
  if (b.minWords !== void 0 && words < b.minWords) out.push(`${words} word${words === 1 ? "" : "s"}, at least ${b.minWords}`);
  if (b.maxWords !== void 0 && words > b.maxWords) out.push(`${words} words, at most ${b.maxWords}`);
  if (b.maxChars !== void 0 && text.trim().length > b.maxChars)
    out.push(`${text.trim().length} characters, at most ${b.maxChars}`);
  if (b.maxLines !== void 0 && b.charsPerLine) {
    const lines = slotLines(text, b.charsPerLine);
    if (lines > b.maxLines) out.push(`about ${lines} lines, at most ${b.maxLines}`);
  }
  if (b.maxSentences !== void 0) {
    const n = slotSentences(text);
    if (b.maxSentences === 0 && n > 0 && words > 3)
      out.push(slot === "point" ? "a full sentence, where a fragment belongs" : "a sentence, where a label belongs");
    else if (b.maxSentences > 0 && n > b.maxSentences) out.push(`${n} sentences, at most ${b.maxSentences}`);
  }
  return out;
}
export {
  MAX_POINTS,
  NOTE_CUE_WORDS,
  PRESENTED_TITLE_AIM,
  SLOT_BUDGETS,
  TITLE_WORDS,
  WORD_GUIDES,
  slotLines,
  slotProblems,
  slotSentences,
  slotWords
};
