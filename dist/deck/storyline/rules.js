// src/deck/storyline/rules.ts
import { WORDS_PER_MINUTE } from "../../speech.js";
import { NOTE_CUE_WORDS, PRESENTED_TITLE_AIM, TITLE_WORDS } from "../budgets.js";
var LINT_RULES = {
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
};
var MAX_TITLE_WORDS = TITLE_WORDS["read-alone"];
export {
  LINT_RULES,
  MAX_TITLE_WORDS,
  WORDS_PER_MINUTE
};
