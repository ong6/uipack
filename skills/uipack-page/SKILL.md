---
name: uipack-page
description: >-
  Build or restyle a page or deck with UiPack from its recipe: a landing or product page, a
  documentation or article page, a slide deck or talk, a dashboard, a phone app in web screens, or a 3D hero or motion
  explainer on one of them. Use for "landing page", "make slides", "docs page", "dashboard", "mobile app", "in
  our style", "on brand", "swap the style", or any page in a repo that installs uipack. Not for a
  figure alone (uipack-diagram), words alone (uipack-copy), a new site's look (uipack-spec), or
  grading a finished page (uipack-review).
---

# Build a page

Paths are relative to the package root: `node_modules/uipack/` in a site, or a clone of uipack.

**Read [docs/agents/quickstart.md](../../docs/agents/quickstart.md) first.** For a landing page, an app page or
an article it is enough: install, brand, dark mode, parts, templates, design rules and the final check. The
rest of this skill covers what it leaves out.

## Whose look is it?

| Case | Do |
| --- | --- |
| The repo has a `STYLE.md` | Follow it. It wins over the quickstart |
| A page on a site with its own look and no `STYLE.md` | Match the site: point the inputs at its variables ([a host with its own look](../../docs/theming.md#a-host-with-its-own-look)) |
| A new site | Set the inputs and build the first page. Write a short `STYLE.md` alongside it (`uipack-spec`) |
| A demo or a one-off | Set the inputs to suit the subject. No spec |

When the brief or the spec leaves a value out, derive it from the brand inputs, use it, and list it in your
report. Don't stop to ask, and don't put `TODO` in code. When a fact is missing, leave it out.

## Other kinds of page

| Page | Read | Start from |
| --- | --- | --- |
| Deck or talk | [Deck recipe](../../docs/recipes/deck-slide.md), then [deck storytelling](../../docs/deck-storytelling.md); dense readouts: [consulting slides](../../docs/deck-consulting.md) | `starterDeck(template)` from `uipack/deck` |
| A set of docs pages | [Documentation recipe](../../docs/recipes/documentation.md), [docs layout](../../docs/docs-layout.md) | `DocsLayout`, `DocsMarkdown` |
| A phone app | [Phone app recipe](../../docs/recipes/phone-app.md), [mobile style guide](../../docs/system/mobile.md), [mobile parts](../../docs/mobile.md) | `templates/phone.tsx`, `uipack/mobile` |
| A 3D object | [3D objects](../../docs/objects.md) | `ObjectScene`, loaded lazily |
| A figure that plays | [Playing figures](../../docs/play.md) | `uipack/play` |

## Order of work

1. **The point.** Write the one sentence the page must make its reader believe. If the brief doesn't say, choose
   the most likely one and state it.
2. **The words,** from the facts you were given (`uipack-copy` for anything long).
3. **A template,** then change its order, layout and figure to suit. No order is required.
4. **The parts.** Check a prop in the part's document or in `dist/types/` before using it. When nothing fits,
   write the part in the project with roles, and report it. Don't invent a prop, and don't stop to change
   UiPack.
5. **Look and fix.** Open it at 1440 and 390, light and dark. Fix what looks weak, not only what is broken.

On a site that already has a header, footer and theme, use them.

## Check

Go through the [quickstart's check](../../docs/agents/quickstart.md#7-check-before-you-finish) in a browser
you launched yourself, never a tab the person has open. For a deck, run `lintDeck` after the last edit and fix or
explain every `error` and `warn`. A formal grade is a separate job (`uipack-review`).

Report what you built, the values you chose, the parts you wrote locally, and what you could not check. Never
describe a render you did not see.
