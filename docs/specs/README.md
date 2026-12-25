# Site specs

A site spec is one file, `STYLE.md` at the root of the site's repo, that says how the site looks, is laid
out and sounds, so the next person or agent keeps it that way. This page says when to write one and how.

## Do you need one?

| Situation | Do |
| --- | --- |
| One page, a demo, a prototype | No spec. Set the [brand inputs](../theming.md#inputs) and build from the [quickstart](../agents/quickstart.md) |
| A page on a site that has a `STYLE.md` | Follow it. Never write a second one |
| A new site with more pages to come | A short spec, written alongside the first page |
| A site that should look like another | `extends: <that spec's id>` and only what differs |
| A talk series with its own look | A spec with `pages: [deck]` |

A spec records decisions. It does not have to come before the first page: choosing a colour is easier with
the page in front of you.

## Writing one

1. **Copy the [template](TEMPLATE.md)** to `STYLE.md` at the root of the site's repo.
2. **Set the inputs** from the brief, the logo or the live site. When a value is missing, choose one that
   suits the subject. List every value you chose under "Chosen for you", so the owner can change it.
3. **Leave the rest derived.** `uipack/brand.css` works out the other roles. Write down a role only when you
   override it, and say why.
4. **Say what makes the site its own:** the one idea in "Identity", the layouts it uses and its voice. These
   matter more than the values.
5. **Build a page with it,** look at it in light and dark, and correct the spec to match what works.
6. **Add it to the [registry](registry.md)** if it is one of the sites UiPack is kept for. From another repo,
   report the row instead.

Finished means no `TODO` is left. Something only the owner can settle goes under "Open questions", with the
value in use meanwhile.

What a spec may set, and what holds everywhere: [spec settings](../system/spec-settings.md).

## The specs here

- [Technical](technical.md): the package's own look, and the default.
- [Motion](motion.md): the talk-deck style.
- [The docs site](docs-site.md): a spec that extends Technical and lists only its differences.

## Building a style from a spec

Most sites never need this. Inputs and a few role overrides in the site's CSS are enough. Build a style only
when UiPack itself must render a look the inputs can't reach, such as a second deck style.

1. **Values.** Create `src/styles/<id>.css` with one `[data-ui-style="<id>"]` block inside
   `@layer uipack.tokens`, setting what `technical.css` sets. A base colour is two values, `--ui-ink--light` and
   `--ui-ink--dark`; `src/styles/roles.css` joins them and
   [derives the rest](../system/style.md#derived-roles). Never edit Technical's values to get another look.
2. **Ornaments.** The [ornament roles](../system/style.md#ornament-and-page-parts) are values too. They never
   take space, so a style changes how a part is drawn and not where it sits.
3. **Faces.** Add each face to `src/styles/fonts/` as a latin-subset woff2 with its licence
   (`OFL-<face>.txt`), and to `src/styles/fonts.css` with `font-display: swap` and a metric-matched
   fallback.
4. **Register it.** Add the file to `styleFiles` in `scripts/css-bundles.ts`, the id to `UiStyleId` and
   `uiStyles` in `src/style.ts`, and the file to `STYLE_FILES` in `test/style-values.ts`.
5. **Test it.** `test/style-roles.test.tsx` checks that every role is set, and contrast in both themes;
   `test/no-hex.test.tsx` keeps colours in `src/styles`. Then look at a page, a deck and a figure at 1440
   and 390, light and dark.
6. **Write it up.** Set `status: implemented` and `values:` in the spec and add it to the registry. Add the
   spec to `test/style-docs.test.tsx`, which prints its value table for you to paste in.
