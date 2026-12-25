# Web discoverability

How a page built with UiPack gets found, read and quoted: by search engines, by answer
engines (ChatGPT search, Perplexity, Claude, Google AI Overviews and AI Mode), and by people on a
slow phone. This page lists the checks every site should hold itself to, the server-HTML patterns
that prevent crawler blind spots, and the crawler policy defaults.

What the sources agree on: answer engines retrieve from an index and quote pages they can fetch,
so the basics decide visibility. Google says AI Overviews and AI Mode have "no additional
technical requirements" beyond being indexed and eligible for a snippet, and that llms.txt files,
"chunking" and AI-only rewrites are not needed for Google Search ([AI features][g-ai],
[AI optimization guide][g-aio]). Spend effort on real text in the HTML, a correct head, honest
structured data, an explicit crawler policy and a fast first view.

The detail is split by topic:

| Topic | File |
| --- | --- |
| The head, fonts, structured data and the FAQ | [Head and structured data](web-discoverability/head-and-structured-data.md) |
| robots.txt, sitemap.xml, llms.txt, the feed and lazy sections | [Crawl files](web-discoverability/crawl-files.md) |

## Checklist

A site page is ready to be found and quoted when:

| # | Check | How |
| --- | --- | --- |
| 1 | Every headline, demo step, stat and answer is **text in the server HTML**, not only in animation frames, canvas or `::before`. | Server-render or pre-render the page. Ensure animated UI pieces output their final text once in SSR HTML (see [the HTML audit](#server-html-audit)). |
| 2 | **One `h1`** (the hero title), then `h2` per section and `h3` per card or question, with no skipped levels. | Keep visual font size independent from semantic heading level (`h1`–`h6`). |
| 3 | **Links are links.** Navigation and CTAs that go somewhere are `<a href>`. | Never fake navigation with `<div onClick>` or `<button>`. |
| 4 | **A real head**: unique title, description, absolute canonical without view-state parameters, Open Graph and Twitter tags; links to the Markdown twin, `llms.txt` and the feed where the site has them. | Emit in server HTML (framework metadata API or static `<head>` template); see [Head and structured data](web-discoverability/head-and-structured-data.md). |
| 5 | **JSON-LD for what the page shows**: the organisation or person, the site, the product with the Pricing section's offer, the FAQ. Nothing invisible, no invented ratings. | Emit a safely escaped `<script type="application/ld+json">` graph from visible page data. |
| 6 | **Answers that stand alone**: each FAQ answer's first sentence answers the question and names the product instead of "it". | Generate visible FAQ markup (`h3` or native `<details>`) and `FAQPage` JSON-LD from the same array. |
| 7 | **robots.txt with a stance per AI crawler**, `sitemap.xml` with accurate `lastmod`, and (optionally) `llms.txt` and an RSS feed. | Generate in your site's build script or route handlers ([crawl files](web-discoverability/crawl-files.md)). |
| 8 | **Fast first view**: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms at the 75th percentile ([web.dev][wd-cwv]). | Preload only the hero's display face (`uipack/fonts/*`), keep motion idle until in view, and apply `content-visibility: auto` only to sections below the last in-page anchor. |

## Server-HTML audit

Crawlers that do not run JavaScript read the HTML as served; Google renders JavaScript but still
recommends server-side or pre-rendering because "not all bots can run JavaScript"
([JavaScript SEO basics][g-js]). Verify animated site components with `renderToString` (or an SSR
snapshot) to avoid these common failure modes:

| Pattern | Failure mode | Fix |
| --- | --- | --- |
| Text scramble | Server HTML holds the text twice: a transparent ghost plus the live layer. Text extraction reads "Forty in. Three left. Forty in. Three left." | Server HTML and the first client render hold the text once, visible. Mount the live (`aria-hidden`) layer after hydration over the ghost, which stays the accessible text. |
| Number ticker | Same duplication ("37 37"). | Render the final value once, visible, until mounted; then count up. |
| Stepped product demo | Server HTML only contains frame 0: the first step and starting metric. Later steps, actions and the final result exist only after playback. | Keep a transcript of every step, action and the final result in the HTML: visible under reduced motion, visually hidden otherwise, so crawlers and screen readers get the whole demo. |
| Line-by-line reveal | Line spans have no whitespace between them, so extracted text runs lines together ("…coffee.It leaves…"). | Keep a real space between every wrapped line unit; block layout collapses it visually while text extraction preserves spaces. |
| Marquee | Server HTML lists every item twice (the loop copy is `aria-hidden` and `inert`, but still in raw text). | Add the loop duplicate only after client mount; server HTML lists each item once. |
| Headings & links | Skipped heading levels or `<button>` used for page navigation. | One `h1`, sequential `h2`/`h3`, real `<a href>`, and decorative SVGs marked `aria-hidden="true"`. |
| Decorative visuals | Unsized canvases or text hidden in CSS `::before`/`::after`. | Size SVGs by `viewBox` and CSS or explicit `width`/`height`; keep `::before`/`::after` purely decorative (`content: ""`). |

UiPack's figure components render SVG or plain HTML rather than raster images, so there is no `<img>` to size; give your own images
`width` and `height` (or `aspect-ratio`) so they reserve their box.

## AI crawler stance

Name each crawler explicitly in `robots.txt`, whatever the policy, so the file documents the
decision. The default for marketing pages is **allow-all**.

| Agent | Operator | Purpose | allow-all | search-only | What blocking it changes |
| --- | --- | --- | --- | --- | --- |
| OAI-SearchBot | OpenAI | Search index | allow | allow | Not shown in ChatGPT search answers, only as navigational links ([OpenAI][oai]). |
| ChatGPT-User | OpenAI | User-asked fetch | allow | allow | Little: user-initiated, so "robots.txt rules may not apply" ([OpenAI][oai]). |
| GPTBot | OpenAI | Training | allow | disallow | Content not used to train OpenAI's foundation models; independent of search ([OpenAI][oai]). |
| Claude-SearchBot | Anthropic | Search index | allow | allow | Less visible and accurate in Claude's search results ([Anthropic][ant]). |
| Claude-User | Anthropic | User-asked fetch | allow | allow | Claude cannot retrieve the page for a user's question ([Anthropic][ant]). |
| ClaudeBot | Anthropic | Training | allow | disallow | Future content excluded from Anthropic's training data ([Anthropic][ant]). |
| PerplexityBot | Perplexity | Search index | allow | allow | Not surfaced or linked in Perplexity answers; it is not used for training ([Perplexity][pplx]). |
| Perplexity-User | Perplexity | User-asked fetch | allow | allow | Little: it "generally ignores robots.txt rules" ([Perplexity][pplx]). |
| Google-Extended | Google | Training and Gemini grounding | allow | disallow | Content not used to train Gemini or to ground Gemini Apps and Vertex AI answers. No effect on Google Search, AI Overviews or ranking ([Google crawlers][g-crawlers]). |
| Applebot-Extended | Apple | Training | allow | disallow | Content not used to train Apple's foundation models; Applebot search is unaffected and it crawls nothing itself ([Apple][apple]). |
| CCBot | Common Crawl | Open archive | allow | disallow | Left out of Common Crawl's corpus, which many training sets use ([Common Crawl][cc]). |

**Why allow-all by default.** A landing page is marketing copy written to be repeated. Blocking a
training crawler does not remove the page from any answer engine, but it gives up two things: the
product's name and positioning in future models that answer without browsing, and, for
Google-Extended, grounding in Gemini Apps. Google Search and AI Overviews use Googlebot, which no
preset touches. Choose **search-only** for pages whose value is original writing you do not want
trained on (articles, documentation, research): answer engines can still find, fetch and cite them.
**block-all** refuses every listed AI agent. Two caveats: robots.txt is a request, not access
control, and user-triggered agents may not follow it.

## A fast first view

What moved the numbers when UiPack's own pages were measured:

- **Ship less script to the first screen.** Splitting one shared entry file into a file for each page, loading
  the current page's file beside it and painting the intro first took one page's mobile LCP from 3.16 s to
  1.67 s. No font change came close.
- **Preload only the headline's face, and only on wide screens** if that is where the swap moves a line. On a
  slow phone connection the same preload competed with the scripts and made LCP worse.
- **`font-display: optional` did not help.** The requests are the same, and a slow first visit keeps the
  fallback face.
- **Hold the layout.** A headline that re-wrapped when its font arrived accounted for most of the layout shift on
  a wide screen (0.042). A loading placeholder replaced by a whole page caused the rest: keep the shell in place
  and fill it.
- **Compare like with like.** Lighthouse simulates a slow connection and a browser trace observes one load, so
  their mobile LCP can differ by a factor of two. Judge a change with the same tool, over several runs.

## Limits

- Client-only SPAs do not expose raw HTML to non-JS crawlers; a public site should server-render or
  pre-render every indexable route so checks 1, 4 and 5 arrive in the initial HTML.
- Staging previews and non-public docs (such as `ui.junxiong.dev`, which sends `X-Robots-Tag:
  noindex`) should explicitly block indexing rather than relying on `robots.txt` alone.
- Social previews fall back to a summary card unless you publish an explicit `og:image` (1200×630).
- The FAQ JSON-LD no longer earns a Google rich result; it is kept for other consumers.
- In a stepped product demo, make sure rich result rows or key numbers appear in the HTML
  transcript as well as the interactive screen.

## Sources

- Google Search Central: [AI features and your website][g-ai]; [Optimizing for generative AI search][g-aio]; [JavaScript SEO basics][g-js]; [Structured data general guidelines][g-sd]; [Software app structured data][g-app]; [Documentation updates][g-updates] (FAQ rich result removed); [robots.txt][g-robots]; [Build a sitemap][g-sitemap]; [Google's common crawlers][g-crawlers] (Google-Extended).
- Crawler operators: [OpenAI][oai]; [Anthropic][ant]; [Perplexity][pplx]; [Apple][apple]; [Common Crawl][cc].
- [llmstxt.org][llms].
- web.dev: [Web Vitals][wd-cwv]; [Best practices for fonts][wd-fonts]; [content-visibility][wd-cv].

All read in October 2026.

[g-ai]: https://developers.google.com/search/docs/appearance/ai-features
[g-aio]: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
[g-js]: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
[g-sd]: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
[g-app]: https://developers.google.com/search/docs/appearance/structured-data/software-app
[g-updates]: https://developers.google.com/search/updates
[g-robots]: https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt
[g-sitemap]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
[g-crawlers]: https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
[oai]: https://platform.openai.com/docs/bots
[ant]: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
[pplx]: https://docs.perplexity.ai/guides/bots
[apple]: https://support.apple.com/en-us/119829
[cc]: https://commoncrawl.org/ccbot
[llms]: https://llmstxt.org/
[wd-cwv]: https://web.dev/articles/vitals
[wd-fonts]: https://web.dev/articles/font-best-practices
[wd-cv]: https://web.dev/articles/content-visibility
