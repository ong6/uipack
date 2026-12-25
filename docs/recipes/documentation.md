# Build a docs page or an article

How to build a page someone reads: product documentation in a shell with navigation, or a long article.
Start from `node_modules/uipack/templates/article.tsx`, or from `DocsLayout` for a set of pages.

## Which one

| You have | Build | From |
| --- | --- | --- |
| Many short pages people jump between | A docs shell | `DocsLayout` and `DocsMarkdown`, `uipack/docs` |
| One piece people read from start to end | An article | One column of prose, with figures and `uipack/article` parts where they help |

## A documentation page

A reader arrives with a task and leaves when it works.

1. The page's plain name as the `h1`, then one line on what the page is for.
2. The answer most people came for: the command, the values, the smallest example.
3. One `##` for each thing a reader might jump to, each with an example they can copy.
4. Related pages.

Every example runs as written once its placeholders are filled. A name you were not given is a marked
placeholder (`<cursor>`, `YOUR_API_KEY`), and the page says so once. Never invent one that looks real.

```tsx
import { DocsLayout, DocsMarkdown, extractDocsHeadings } from "uipack/docs";
import "uipack/docs.css"; // needs react-markdown and remark-gfm

<DocsLayout
  productTitle="Northlight"
  productHref="/"
  sections={[{ title: "Start", items: [{ title: "Install", href: "/docs" }] }]}
  activeHref="/docs"
  onThisPage={headings}
>
  <DocsMarkdown source={markdown} />
</DocsLayout>
```

Everything the shell can do is in [Docs layout](../docs-layout.md).

## An article

A reader arrives curious and leaves when bored. Open with the finding, not the background.

- **Shape.** The title, one or two sentences that give the finding away, then the argument in the order it
  convinces. The article parts have no fixed sequence and none is required.
- **Figures** go where the words get hard, and each one makes a single point. Give the most important one more
  width than the text. A figure made for this article stays in this project.
- **Measure.** 45 to 80 characters a line, body text at 17 to 19px, more space above a heading than below.
- **Change of pace.** A long piece needs a wide figure, a short section or a large number now and then.

| Need | Part | From |
| --- | --- | --- |
| A numbered strip above a section | `LayerHead` | `uipack/article` |
| Terms to know | `TermList` | `uipack/article` |
| An aside, or a question to test yourself | `Callout` (`kind="note"` or `"selftest"`) | `uipack/article` |
| What changed, and when | `ChangeNote` | `uipack/article` |
| Further reading; your own related notes | `LinkList`; `NoteCard`, `NoteCluster` | `uipack/article` |
| Something for the reader to try | `Sorter`, `StepSlider` | `uipack/article` |
| Code | `CodeBlock` | `uipack/ui` |
| A diagram | `Figure` or a preset ([diagrams](../diagrams.md)) | `uipack`, `uipack/presets` |
| A line over time; one curve explained | `SeriesChart`; `CurvePlot` | `uipack/charts`; `uipack` |
| A figure that plays once | [Playing figures](../play.md) | `uipack/play` |

The words: [read-alone documents](../system/writing/documents.md) and
[figure labels and captions](../system/writing/figures.md).

## Before you ship

- The first paragraph is worth reading on its own.
- Each caption states the figure's point, and its counts match the drawing.
- Every link resolves and every example runs.
- At 390, tables scroll in their own box and figures use their narrow drawing.
- The [quickstart check](../agents/quickstart.md#7-check-before-you-finish) passes.
