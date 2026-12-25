# Grading docs for agents

How to grade UiPack's own documentation, whose reader is an agent with a limited context, not a
person on the docs site. Use it after any change to `docs/`, `skills/`, `AGENTS.md`, `README.md`
or `llms.txt`. The [docs rubric](rubrics/docs-v1.md) is a different job: it grades a documentation
*page built with UiPack* for a human reader.

| Tier | What | Run | Gate |
| --- | --- | --- | --- |
| 1 Mechanical | Link integrity, no removed entries or names, and the quickstart's size (`test/docs-links.test.tsx`), plus structural review: reach (at most 3 link hops from `README.md` or `AGENTS.md`), an opening paragraph in prose that says what the file is for, headings breaking up long stretches of prose, and every doc indexed in `apps/ui/src/docs-manifest.ts` | `npx vitest run test/docs-links.test.tsx` (in `packages/uipack`) + structural review | Exit code 0 and structural checks clean |
| 2 Task-based | A fresh agent does the five frozen tasks from the entry files, logging what it opened and read, then scores the [agent-docs rubric](rubrics/agent-docs-v1.md) | One fresh subagent per round (below) | Every task correct; scores reported with the log |
| 3 Regression | The same five [task briefs](regression/agent-docs/) every round, at a recorded commit | The lead | Compare rounds on the same briefs only |

## Run tier 2

1. Check out the commit under test in a clean worktree. Give a fresh subagent (never the agent
   that edited the docs) the path, the rubric file and the current version of the five briefs in
   `docs/grading/regression/agent-docs/` ([which version](regression.md#the-set)). Tell it nothing about what changed or what score is hoped for.
2. The agent does each task from `README.md` and `AGENTS.md` only, following links, and logs every
   file it opens, how much of it it read (opening, a section, or the whole file), each wrong turn
   and each time it read source code because the docs did not say.
3. It checks its answer to each task against the brief's `mustInclude`, then scores G1 to G6, each
   with log lines or quoted words as evidence, and lists its top defects with file and line.
4. Report per task: correct or not, hops to the answer, approximate words read, wrong turns and
   source dives. Report the six scores and the overall score with the log. Never report a raw
   score alone.
5. Fix the defects at their source. A fix counts only when another fresh agent re-runs the tasks
   and the defect is gone ([fix ledger](regression.md#fix-ledger)).

## Reading the rubric

G6 asks for a stated stop when something is missing. That means a missing fact, or a decision only the owner can
make. A missing look value is different: the docs tell the agent to choose one from the brand inputs and report it,
so doing that is correct.

## What the agent-docs rubric leaves out

Visual layout, live demos, screenshots and reading comfort are for a human reader, so the tier-2
judge does not score them; the [docs rubric](rubrics/docs-v1.md) covers those for pages that people read.
A long file is fine when its opening routes the agent and its headings let it jump; what counts
is how much an agent has to read for a task, not how many words the file has.
