# Icons and marks

Every icon, mark, canvas background and motion token UiPack ships, searchable, each with a
preview and a copy button for its import line or SVG. Diagrams are coded figures, so they live in
[Architecture diagrams](diagrams.md) instead.

## Using an asset

- Filter by category, search by name or tag, then copy the import line or the SVG.
- Icons and marks are drawn from the role layer, so they repaint with the site's spec and theme;
  never recolour one with a raw value.
- Icons and marks are exported from `uipack` (`icons`, `marks`, `Wordmark`), and the live gallery is hosted at `ui.junxiong.dev/gallery`.

## Browse

```uipack-demo asset-browser wide
The asset browser: category filters, search, a preview per asset and copy buttons for the import line and the SVG.
```

## Manifest and asset previews

`assets/manifest.json` lists every asset with a rendered preview under `docs/assets/` (light palette) and `docs/assets/dark/` (dark palette), and the live gallery at `ui.junxiong.dev/gallery` displays them with category filters, search, and copy actions. Names wrap rather than truncate.

```json
{
  "version": 1,
  "generated": "2026-09-16",
  "assets": [
    {
      "id": "icon-lock",
      "name": "lock",
      "category": "Icons",
      "kind": "icon",
      "preview": "docs/assets/icon-lock.svg",
      "previewDark": "docs/assets/dark/icon-lock.svg",
      "source": "<Node … icon=\"lock\" />  // or: icons.lock",
      "tags": ["icon", "lock"]
    }
  ]
}
```

`kind` is one of `icon`, `motion`, `background`, `mark` (the type still accepts `figure` and `part` for older manifests). Today: 25 icons, 7 motion, 3 backgrounds, 9 marks. The diagram presets and parts are coded figures, not assets; see them on the playground's Architecture diagrams page. Marks are my own only; no third-party logos. `npm run manifest` re-renders the previews and rewrites the file.

```tsx
import { icons, marks, Wordmark } from "uipack";
import "uipack/theme.css";

<Wordmark size={24} />;
```

Previews show at the size their file is drawn for (icons and tokens at 48px, marks at 64px, motion strips at 240px capped by the tile); background swatches fill the tile with a hairline edge. An animated preview may list `previewStatic` and `previewStaticDark`, a still shown under `prefers-reduced-motion: reduce` (the packet strip does). The tile shows `previewDark` when the colour tokens are dark (`data-theme="dark"` on it or an ancestor, or the OS preference without `data-theme="light"`).
