# Crawl files

How to generate `robots.txt` (with a stance per AI crawler), `sitemap.xml`, `llms.txt`, `llms-full.txt`
and an RSS feed in your site's build script or route handlers, and when to apply `content-visibility: auto`.
The crawler table and why the default allows all are in
[Web discoverability](../web-discoverability.md#ai-crawler-stance).

## Generating crawl files

Generate these static files at build time (or serve them from framework route handlers) from one
manifest of your site's routes and real edit dates:

- **`robots.txt`**: emit a `*` group, then one explicit group per AI crawler with a comment saying
  what it does and whether it is allowed, and finish with a `Sitemap:` line. A crawler obeys only
  the most specific group that names it, and user-agent groups are not combined with `*`
  ([robots.txt][g-robots]), so repeat private `Disallow:` paths (such as `/app/` or `/api/`) in
  every allowed group.

  ```txt
  User-agent: *
  Allow: /
  Disallow: /app/
  Disallow: /api/

  # OpenAI search index (allowed)
  User-agent: OAI-SearchBot
  Allow: /
  Disallow: /app/
  Disallow: /api/

  # OpenAI model training (disallowed on original writing; allow on marketing pages)
  User-agent: GPTBot
  Disallow: /

  Sitemap: https://example.com/sitemap.xml
  ```

- **`sitemap.xml`**: emit `<loc>` and `<lastmod>` only, for this site's own indexable URLs (exclude
  `noindex` pages and external links). Google ignores `<priority>` and `<changefreq>` and uses
  `<lastmod>` only while it is "consistently and verifiably" accurate ([build a sitemap][g-sitemap]),
  so populate `<lastmod>` from real content changes (frontmatter dates or `git log -1 --format=%cs`)
  or omit it rather than stamping the build date. Validate dates as W3C/ISO 8601.

- **`llms.txt`** per [llmstxt.org][llms]: an H1 site name, a blockquote summary, optional detail
  paragraphs, H2 sections of Markdown list lines (`- [Title](url): notes`), and `## Optional` last
  for links an agent may skip. Where a page has a Markdown twin, link the Markdown URL. Google
  Search does not use `llms.txt` and it neither helps nor hurts there ([AI optimization guide][g-aio]);
  it is a cheap courtesy to tools that read it.

- **`llms-full.txt`** (optional, when pages have Markdown source): start with the `llms.txt` header
  and a `Source:` line, then concatenate each page as `# Title`, `URL:`, `Updated:` (from `lastmod`)
  and its body text, separated by `---`, in `llms.txt` order. Strip YAML frontmatter and any
  leading H1 that repeats the title, then list `llms-full.txt` under `## Optional` in `llms.txt` as
  "Full text".

## RSS feed

Publish an RSS 2.0 feed and link it from `<head>` with
`<link rel="alternate" type="application/rss+xml" title="Site name" href="/feed.xml">`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Site notes</title>
    <link>https://example.com</link>
    <description>What changed and why.</description>
    <atom:link href="https://example.com/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>Tue, 20 Oct 2026 00:00:00 GMT</lastBuildDate>
    <item>
      <title>Filters run before drafts</title>
      <link>https://example.com/notes/filters</link>
      <guid isPermaLink="true">https://example.com/notes/filters</guid>
      <pubDate>Tue, 20 Oct 2026 00:00:00 GMT</pubDate>
      <description>&lt;p&gt;HTML is XML-escaped.&lt;/p&gt;</description>
    </item>
  </channel>
</rss>
```

Rules to keep the feed valid:

- Order newest entry first; include `atom:link rel="self"`, which feed validators expect.
- XML-escape text and HTML descriptions, and drop control characters XML 1.0 cannot carry.
- Format `pubDate` and `lastBuildDate` as RFC 822 in GMT.
- Default an item's `<guid>` to its absolute link (`isPermaLink="true"`); supply a stable non-URL
  `guid` (`isPermaLink="false"`) if the URL may change.
- Set `lastBuildDate` to the newest entry's date, not the deploy time, for the same reason as
  `<lastmod>`: a timestamp that changes on every build says nothing.
- Reject relative channel links or unreadable dates at build time.

## Lazy-rendered sections (`content-visibility: auto`)

Setting `content-visibility: auto` with `contain-intrinsic-size: auto 720px` on low-page sections
lets the browser skip layout and paint until a section nears the viewport and then remember its
real size ([web.dev, content-visibility][wd-cv]). The content stays in the DOM and the
accessibility tree, so crawlers, find-in-page and screen readers still get it.

Use it only **below the last in-page link target**: an anchor jump computes its scroll position
from the placeholder heights of unrendered sections above it. If an FAQ sits above a `#pricing`
anchor, leave `content-visibility: auto` off on the FAQ.

[g-aio]: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
[g-robots]: https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt
[g-sitemap]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
[llms]: https://llmstxt.org/
[wd-cv]: https://web.dev/articles/content-visibility
