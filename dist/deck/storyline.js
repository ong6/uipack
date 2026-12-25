// src/deck/storyline.ts
import { SLIDE_ROLES, REPEATABLE_ROLES } from "./storyline/roles.js";
import {
  STORYLINE_TEMPLATES,
  getStorylineTemplate,
  templateOutline
} from "./storyline/templates.js";
import {
  LINT_RULES,
  MAX_TITLE_WORDS,
  WORDS_PER_MINUTE
} from "./storyline/rules.js";
import { LINT_CHECKS, lintDeck, talkSeconds } from "./storyline/checks.js";
import { storylineOf, formatStoryline } from "./storyline/ghost.js";
export {
  LINT_CHECKS,
  LINT_RULES,
  MAX_TITLE_WORDS,
  REPEATABLE_ROLES,
  SLIDE_ROLES,
  STORYLINE_TEMPLATES,
  WORDS_PER_MINUTE,
  formatStoryline,
  getStorylineTemplate,
  lintDeck,
  storylineOf,
  talkSeconds,
  templateOutline
};
