# Head and structured data

Site-level patterns for a page's `<head>`, its font preloads (`uipack/fonts/*`), its JSON-LD and
its FAQ. UiPack does not ship head or JSON-LD helpers; implement these directly in your framework's
head/metadata API or a small site module alongside `uipack/styles.css`. The checklist they serve is
in [Web discoverability](../web-discoverability.md).

## Head tags

Every server-rendered or pre-rendered HTML document should emit:

- **Unique `<title>`**: specific first, brand last, under about 60 characters.
- **`<meta name="description">`**: one or two plain sentences.
- **`<link rel="canonical">`**: absolute URL without view-state or tracking parameters (`?theme=`,
  `?utm_*`). Google accepts a canonical set by JavaScript only if it matches the HTML one, so emit
  it on the server ([JavaScript SEO basics][g-js]).
- **Open Graph & Twitter tags**: `og:title`, `og:description`, `og:url`, `og:type` (`website` or
  `article`), `og:site_name`, `og:locale`, `og:image` (with `width`, `height`, `alt`), and
  `twitter:card` (`summary_large_image` when an image exists, else `summary`).
- **Article dates** (for posts): `article:published_time` and `article:modified_time`.
- **Machine-readable twins** (optional, when the site serves them):
  - `<link rel="alternate" type="text/markdown" href="/raw/page.md">` (Markdown twin of the page)
  - `<link rel="describedby" type="text/markdown" href="/llms.txt">` (`llms.txt` index)
  - `<link rel="alternate" type="application/rss+xml" title="Site name" href="/feed.xml">` (RSS)
- **`<meta name="robots" content="noindex">`**: use only for staging previews or private/internal
  pages.

```html
<title>Tidy: forty emails in, three that need you</title>
<meta name="description" content="Tidy reads, files and drafts while you watch, and leaves only the messages that need you." />
<link rel="canonical" href="https://tidy.example/" />
<meta property="og:title" content="Tidy: forty emails in, three that need you" />
<meta property="og:description" content="Tidy reads, files and drafts while you watch, and leaves only the messages that need you." />
<meta property="og:url" content="https://tidy.example/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Tidy" />
<meta property="og:image" content="https://tidy.example/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="The Tidy inbox" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="describedby" type="text/markdown" href="https://tidy.example/llms.txt" />
<link rel="alternate" type="application/rss+xml" title="Tidy" href="https://tidy.example/feed.xml" />
```

## Font preloads

```html
<!-- Preload only the hero's display weight, and only where the swap shifts layout -->
<link
  rel="preload"
  as="font"
  type="font/woff2"
  href="/fonts/ibm-plex-sans-latin-600-normal.woff2"
  crossorigin
  media="(min-width: 720px)"
/>
```

Make sure the preloaded `href` matches the exact bundled URL that your stylesheet's `@font-face`
fetches (for Technical, `uiStyles[0].preload` in `uipack` names `ibm-plex-sans-latin-600-normal.woff2`
from `uipack/fonts/*`; for Motion, `instrument-sans-latin-700-normal.woff2`). Preload only the face
the hero shows and nothing else: every preload takes bandwidth from the first view and ignores
`unicode-range` ([web.dev, font best practices][wd-fonts]).

## Structured data (JSON-LD)

Emit a single `<script type="application/ld+json">` `@graph` per page describing only visible
content. Always escape `<`, `>`, `&`, U+2028 and U+2029 as Unicode escapes (`\u003c`, etc.) when
serialising JSON inside `<script>` so a string containing `</script>` cannot break out of the tag.

| schema.org type | Use for | Key rules |
| --- | --- | --- |
| `Organization` | Company or product publisher | Give a stable `@id` (`https://example.com/#organization`) and `sameAs` profile URLs. |
| `Person` | Personal site owner / author | Publish full `Person` with `sameAs` (GitHub, LinkedIn, home site) once, and reuse its `@id` (`https://example.com/#person`) across every site/subdomain. |
| `WebSite` | Site root | Link `publisher` to the `Organization` or `Person` `@id`. |
| `Offer` | Pricing plan | Match the visible Pricing section's price and currency; include `UnitPriceSpecification` for monthly/annual billing and `eligibleDuration` for trials. |
| `SoftwareApplication` / `WebApplication` / `MobileApplication` | Software products | Link `offers` and `publisher`. Google's app rich result needs real ratings or reviews ([software app][g-app]); omit `aggregateRating` rather than invent it. |
| `Product` | Physical or generic products | Include visible `image`, `brand`, `sku` and `offers`. |
| `FAQPage` | Visible FAQ section | Generate from the same `items` array that renders the visible questions and answers. |
| `BreadcrumbList` | Page hierarchy | Number items in order; the final item may omit `item` URL. |
| `Article` / `BlogPosting` | Posts and essays | `dateModified` defaults to `datePublished` and must not precede it. For `author`, emit `{ "@type": "Person", "@id": "…#person", "name": "…" }` — never a bare `{ "@id" }` without a name. |
| `WebPage` / `AboutPage` | Standard pages | Set `@id` to `url#webpage`, `isPartOf` to the `WebSite`, and `dateModified` from the last real edit. |
| `ProfilePage` | `/about` or personal bio | Set `mainEntity` to the full `Person` node with `sameAs`, keeping the home site's `@id`. |
| `SoftwareSourceCode` | Library or open-source tool | Include `codeRepository`, `programmingLanguage`, `license`, `version`, `author`. |
| `CollectionPage` + `ItemList` | Blog or project index | Set `mainEntity` to an `ItemList` of visible entries numbered in page order. |

Structured data must describe content visible on the page and must not mislead
([structured data guidelines][g-sd]). Google stopped showing FAQ rich results on 7 May 2026
([Search Central updates][g-updates]) and says structured data "isn't required" for its AI
features ([AI optimization guide][g-aio]). The FAQ markup stays because it costs nothing, is
generated from the visible text, and other consumers read schema.org; the visible questions and
answers are what gets quoted.

### Personal site + notes subdomain pattern

Sharing one `Person` entity across a home site and a notes subdomain avoids two common failures:
an author written as a bare `{ "@id": "…#person" }` (Google's article guidelines ask for the
author's name), and a `dateModified` set to the deploy date (which changes on every build and says
nothing about content edits).

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": "https://notes.jun.example/post#article",
      "headline": "Who builds the AI stack",
      "url": "https://notes.jun.example/post",
      "datePublished": "2026-10-01",
      "dateModified": "2026-10-20",
      "author": {
        "@type": "Person",
        "@id": "https://jun.example/#person",
        "name": "Jun",
        "url": "https://jun.example/"
      }
    }
  ]
}
```

Date hand-maintained pages from their source file's last real commit (`git log -1 --format=%cs --
path/to/page`), or leave `dateModified` out when no reliable change date exists. The same rule
holds for sitemap `<lastmod>` ([crawl files](crawl-files.md)).

## FAQ markup and JSON-LD

Drive the visible FAQ and its `FAQPage` JSON-LD from a single data array so they can never drift:

```ts
interface FaqItem {
  question: string;
  answer: string;
}

const faqItems: FaqItem[] = [
  {
    question: "How much does Tidy cost?",
    answer: "Tidy costs $8 a month for one inbox, after a free 30-day trial that needs no card.",
  },
  {
    question: "Does Tidy send email for me?",
    answer: "No, Tidy drafts replies but never sends them.\n\nDrafts wait for you to review.",
  },
];
```

- Render each question as an `h3` in a list layout, or inside native `<details><summary>` for an
  accordion (collapsed `<details>` answers remain in the DOM and server HTML).
- Write each answer's first sentence so it answers the question on its own and names the product
  instead of "it"; subsequent paragraphs add detail.
- On wide viewports (≥1024px), place the FAQ heading, intro and contact aside in 5 of 12 columns
  sticky beside the questions.

[g-aio]: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
[g-js]: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
[g-sd]: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
[g-app]: https://developers.google.com/search/docs/appearance/structured-data/software-app
[g-updates]: https://developers.google.com/search/updates
[wd-fonts]: https://web.dev/articles/font-best-practices
