---
name: uipack-spec
description: >-
  Write, update or check a website's UiPack site spec (its STYLE.md): palette, faces, radii,
  ornaments, density, a layout per page type, writing style and component looks, from the
  template and listed in the registry. Use for "start a new site", "write
  the style spec", "make site B look like site A", "change our accent", "our own layout", "our
  voice", "a spec for this talk series", "add a site to the registry". Not for building pages
  (uipack-page), changing a component look itself (docs/components/), or core rules every site shares.
---

# Write or update a site spec

Paths are relative to the package root: `node_modules/uipack/` in a site, or a clone of uipack.

A spec is one file, `STYLE.md` at the root of the site's repo. It records how the site looks, is laid out and
sounds. One page or a demo doesn't need one: set the brand inputs and build from the
[quickstart](../../docs/agents/quickstart.md).

## Steps

1. **Reuse first.** If the site should look like an existing one, write `extends: <that spec's id>` and only what
   differs.
2. **Copy the [template](../../docs/specs/TEMPLATE.md)** to `STYLE.md` (or `docs/specs/<id>.md` inside uipack).
   Delete the parts that don't apply.
3. **Set the [inputs](../../docs/theming.md#inputs)** from the brief, the logo or the live site.
4. **Choose what is missing.** Pick a value that suits the subject, use it, and list it under "Chosen for you"
   with where it came from. Roles you don't mention stay derived. Leave no `TODO`.
5. **Override a role only when the derived value is wrong here,** and say why. In CSS, set both halves:
   `--ui-paper--light` and `--ui-paper--dark`.
6. **Say what makes the site its own:** the idea in "Identity", a layout for each page type and the voice. Don't
   copy Technical's choices as defaults, since they belong to that look.
7. **Try it.** Put the inputs in the site's CSS and look at a real page, light and dark. Correct the spec to
   match what works.
8. **Register it** in [registry.md](../../docs/specs/registry.md) if it is one of the sites UiPack is kept for.
   Without a clone of uipack, report the row instead.

## Two things to get right

- **Figure colours go in a [diagram theme](../../docs/components/diagrams.md#diagram-themes),** named in the
  spec's frontmatter. It covers live figures, static exports and dark mode together. With none, figures use the
  built-in `blueprint`. Setting the two halves of a `--ui-flow-*` role once on `:root` is allowed for a site that
  has no theme and only wants another hue. Overriding a single figure is not.
- **Some things hold on every site:** contrast, the layout floors and the core writing rules
  ([spec settings](../../docs/system/spec-settings.md)). A request to change one is a change to UiPack: say so.

## Check

- Every input has a value and a reason.
- "Chosen for you" lists everything the brief didn't give.
- Each page type in `pages:` has a layout.
- Text contrast is 4.5:1 or more in both themes, measured on a page.
- No `TODO`, and no table of derived values.

Making UiPack itself render a spec as a style is a separate change, made only when someone asks:
[building a style from a spec](../../docs/specs/README.md#building-a-style-from-a-spec).
