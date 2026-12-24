# UiPack agent guide

| Your task | Read first |
| --- | --- |
| Use UiPack on a site (figure, page, copy, spec) | [`docs/agents/README.md`](docs/agents/README.md) and [`skills/`](skills/README.md) |
| Change UiPack itself | [`docs/system/README.md`](docs/system/README.md), [`docs/design-direction.md`](docs/design-direction.md), and [`src/README.md`](src/README.md) |

## Verification

Before committing changes to `packages/uipack`:

```sh
npm run verify
```

`npm run verify` runs `build` (`tsx scripts/build.ts` — parallel `tsup` ESM + incremental `tsc` declarations + CSS bundles), `typecheck` (`tsc --noEmit`), `lint` (`oxlint`), and `test` (`vitest run`). Run `node scripts/load-entries.mjs` after building to verify every exported ESM entry and stylesheet resolves cleanly, and `npm run check:deck -- <deck.tsx>` when auditing `uipack/deck` slides.

## Architecture & design contract

- **Ten focused entries:** `.` (SVG figure primitives), `./presets`, `./static`, `./objects`, `./docs`, `./charts`, `./play` (figures that play their story once), `./article`, `./presentations`, and `./deck` (full slide deck player, consulting charts, and `lintDeck`). Keep the default SVG entry free of `three` and `react-markdown`; keep `three` lazy inside `uipack/objects`.
- **Style role layer:** Technical Cyanotype (`src/styles/technical.css`) is the default style, backed by role tokens (`src/styles/roles.css`), the Motion talk-deck style (`src/styles/motion.css`), and self-hosted IBM Plex Sans / Mono (`src/styles/fonts.css`, `src/styles/fonts/`). Never write raw hex colour literals in component CSS or TSX (`test/no-hex.test.tsx`).
- **Scoped CSS:** Every stylesheet is scoped under its entry root class (`.uipack`, `.uipack-object`, `.uipack-docs`, `.uipack-span`, `.uipack-stack`, `.uipack-notecard`, etc.). No global resets or un-scoped element styles.
- **SSR & static safety:** Every entry must server-render cleanly without DOM globals or React warnings (`test/ssr.test.tsx`). `uipack/article` stays pure (no React hooks or client-only APIs).
- **Accessible interaction:** Keyboard navigation, touch targets, reduced-motion support, and visible selection without relying on colour alone.
- **Entry registry:** `scripts/entries.ts`, `scripts/css-bundles.ts`, and `package.json` `exports` must stay in sync (`test/package.test.tsx` and `test/exports.test.tsx` enforce this).
