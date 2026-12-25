# Icons and marks

The line icons and marks UiPack ships, with a live browser to search them and copy an import line or the SVG.
Diagrams are drawn from code, so they are in [Architecture diagrams](diagrams.md).

```tsx
import { icons, marks, Wordmark } from "uipack";
import "uipack/theme.css";

<Node x={40} y={40} w={160} h={56} label="Store" icon="db" /> // inside a Figure
<Wordmark size={24} />
```

## Browse

```uipack-demo asset-browser wide
The asset browser: category filters, search, a preview per asset and copy buttons for the import line and the SVG.
```

The full gallery is at [ui.junxiong.dev/gallery](https://ui.junxiong.dev/gallery).

## Using them

- Icons and marks read roles, so they follow the page's brand and theme. Don't recolour one with a raw value.
- An icon supports a label. It doesn't replace one.
- `marks` are my own tools only. No third-party logos.
- The mark that shows which of my sites you are on is `SiteMark` ([the signature](signature.md)), not `Wordmark`.
