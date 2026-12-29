# UiPack agent guide

| Your task | Read |
| --- | --- |
| Build a page, an app or an article with UiPack | [`docs/agents/quickstart.md`](docs/agents/quickstart.md). It is enough on its own |
| Build a phone app | [`docs/recipes/phone-app.md`](docs/recipes/phone-app.md) and the [mobile style guide](docs/system/mobile.md) |
| A diagram, copy, a site's spec, a review | The job's skill in [`skills/`](skills/README.md) |
| Change UiPack itself | This page, [`docs/contributing.md`](docs/contributing.md), then the part's own document |

## Verification

Before committing changes to `packages/uipack` in the development repository (the published tarball omits `scripts` and `devDependencies` and ships prebuilt `dist/`):

```sh
npm run verify
```

It runs `build` (JavaScript, type declarations and CSS bundles), `typecheck`, `lint` (`oxlint`) and `test` (`vitest run`). After a build, `node scripts/load-entries.mjs` checks that every exported entry and stylesheet resolves. For slides, also run `npm run check:deck -- <deck.tsx>`.

## Architecture and design contract

- **Twelve entries:** `.` (SVG figures), `./presets`, `./static`, `./objects`, `./docs`, `./charts`, `./play` (figures that play their story once), `./mobile` (the parts of a phone app), `./article`, `./presentations`, `./deck` (deck player, consulting charts, `lintDeck`) and `./ui` (page parts: header, title block, section, stat tiles, code block, command menu, theme). Keep the default entry free of `three` and `react-markdown`, keep `three` lazy inside `uipack/objects`, and keep `cmdk` an optional peer.
- **Roles, not values.** Parts read roles (`src/styles/roles.css`). Technical (`src/styles/technical.css`) is the default style and Motion (`src/styles/motion.css`) the talk-deck style. A site sets a few brand inputs and `uipack/brand.css` works out the rest ([theming](docs/theming.md)). No raw hex in component CSS or TSX (`test/no-hex.test.tsx`).
- **Light and dark come from the page.** A part follows the nearest theme host and is light with none. No component sets `color-scheme` itself, and no `theme` prop defaults to `"light"`.
- **Cascade.** Only tokens (`uipack.tokens`), the brand (`uipack.brand`) and `base.css` (`uipack.base`, written with `:where()`) are in cascade layers. Component CSS is unlayered on purpose, so a host's element resets don't beat it. A Tailwind site is the exception: it imports `uipack/parts/*` with `layer(components)`, so its utilities win ([quickstart](docs/agents/quickstart.md#with-tailwind-v4)).
- **Scoped CSS.** Every component stylesheet is scoped under its own root class (`.uipack`, `.uipack-docs`, `.uipack-span` and so on). Only the opt-in `base.css` styles plain elements.
- **Server rendering.** Every entry renders on the server without DOM globals or React warnings (`test/ssr.test.tsx`). `uipack/article` stays pure: no hooks, no client-only APIs.
- **Accessible.** Keyboard use, touch targets, reduced motion, and state that never depends on colour alone.
- **Entries stay in step.** `scripts/entries.ts`, `scripts/css-bundles.ts` and the `exports` in `package.json` must agree (`test/package.test.tsx`, `test/exports.test.tsx`).
- **Templates** (`templates/`) are whole pages to copy, built only from exported parts and roles.
- **What belongs here:** a page part moves in when a second site needs it; a figure made for one site stays there ([component first](docs/component-first.md)).
- **This package is mirrored to a public repository.** No secrets, private paths or personal details.
