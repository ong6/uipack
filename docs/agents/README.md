# How agents use UiPack

**To build a landing page, an app page or an article, read the [quickstart](quickstart.md) and start.**
It covers install, brand, dark mode, parts, templates, design rules and the final check in one page. You
don't need the rest of this folder, or the long documents, unless the quickstart sends you to one.

If the repo has a `STYLE.md`, read that too. It is the site's own look and it wins over UiPack's defaults.

## Other jobs

| Job | Read |
| --- | --- |
| Build a phone app, or make one better | [`uipack-phone`](../../skills/uipack-phone/SKILL.md) |
| Draw a diagram | [`uipack-diagram`](../../skills/uipack-diagram/SKILL.md) |
| Write or tighten copy | [`uipack-copy`](../../skills/uipack-copy/SKILL.md) |
| Give a site its own spec | [`uipack-spec`](../../skills/uipack-spec/SKILL.md) |
| Review a finished page | [`uipack-review`](../../skills/uipack-review/SKILL.md) |
| Make a deck | [Deck recipe](../recipes/deck-slide.md) |
| Split a site between several agents | [Multi-agent build](multi-agent-build.md), with the [subagent brief](subagent-brief.md) |
| Change UiPack | [AGENTS.md](../../AGENTS.md) |

The files ship in the package, so read them in `node_modules/uipack/`.

## When two things disagree

The first in this list wins:

1. What the person asked for.
2. The site's `STYLE.md`.
3. The [floors](../system/layout/README.md#floors-what-holds-on-every-site): contrast, keyboard use, no
   sideways scroll, a real phone layout, reduced motion.
4. The quickstart.
5. The reference documents. If one of them contradicts the quickstart, follow the quickstart and mention
   it in your report.

The floors rank below the request only when the person knowingly asks for an exception. Say what it costs.

## Rules that save the most time

- **A missing value is yours to choose.** Derive it from the [brand inputs](../theming.md#inputs), use it,
  and list it in your report. Never leave a `TODO` in code.
- **A missing fact is not.** Leave it out. In a code example, use a marked placeholder such as
  `<cursor>` or `YOUR_API_KEY`.
- **A missing part is yours to write,** in the project, with roles. Report it. Never invent a prop on an
  existing part, and don't stop to change UiPack.
- **Check a prop** in the part's document or in `dist/types/` before you use it.
- **Look before you say it looks right,** at 1440 and 390, light and dark, in a browser you launched.

## Where things live

| Layer | Holds | Where |
| --- | --- | --- |
| Brand inputs and roles | The look | [Theming](../theming.md), a site's `STYLE.md` |
| Templates | Whole pages to copy | `templates/` |
| Parts | Components and classes that read roles | [docs/README.md](../README.md#parts) |
| Recipes | How to think about each kind of page | [Recipes](../recipes/README.md) |
| Core rules | What holds on every site | [The system](../system/README.md) |
