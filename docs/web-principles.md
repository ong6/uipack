# Web principles

The reasoning behind web pages built with UiPack: thirty numbered rules, with a number to hold each one to
where there is one. To build a page, read the [quickstart](agents/quickstart.md) instead; its short list of
design rules comes from here.

These are defaults that usually work, not a look. A site may break the ones marked *(default)* on purpose. The
others are floors.

## Purpose

1. **One goal per page.** One primary action, with the same label wherever it appears, and the only filled
   button in view. The goal is the reader's next step, not the team's.
2. **Show the product working.** The first screen carries the real thing doing its job, with real rows. Never
   an empty panel, a chat box for a product that isn't a chat, or boxes with icons in them. One example worked
   through with real numbers often beats a screenshot.

## Visual

3. **One memorable moment.** It comes from the product's own story, and the rest of the page stays quiet around
   it. A second showpiece belongs on another page. If it is a 3D object, load it late, pause it off screen and
   have a still for phones.
4. **Repeat a shape.** *(default)* Take one form from that moment, such as an angle, a curve or a line, and let
   it return in smaller places. It ties a page together better than repeating a colour.
5. **Depth has a job.** Shadows, raised surfaces and blur say that something floats or can be picked up. Use
   `--ui-shadow-1` to `-3` for that. Most things stay flat.
6. **Hierarchy before colour.** Size, weight, space and the three inks (`--ui-ink`, `-2`, `-3`) do most of the
   work. If a page needs a fourth colour to be clear, look at its layout first.
7. **Few sizes, far apart.** Take type from `--ui-text-1` to `-7` and `--ui-text-display`. Three or four steps on
   a page is plenty. Large type gets tighter leading, about 1 to 1.1; body text about 1.5 to 1.7.
8. **Space from one scale.** Gaps come from `--ui-space-1` to `-8`. Use small steps inside a group and large
   ones between groups, and let sections differ. Use container queries, so a part answers to the room it has.
9. **One accent.** It covers little of the page, and what it touches matters. `--ui-accent-fill` for filled
   areas, `--ui-accent-ink` for text, `--ui-accent-stroke` for lines and marks.
10. **Contrast.** 4.5:1 for small text, 3:1 for large text and for marks, in both themes. Check the third ink on
    every surface it sits on. `test/style-roles.test.tsx` covers the pack's own styles; you check your brand.

## Process

11. **Choose the headline face early.** It carries more of a site's character than any other single choice. Pair
    it with a quiet text face. A brand's own face goes in `--ui-font-display`.
12. **Try two or three really different directions** before polishing one. Different in layout and idea, not
    in accent colour.
13. **Start from something that works.** A [template](recipes/README.md), then change it. Menus, dialogs and tabs come
    from native elements and the `uipack-*` classes.
14. **Motion explains a change.** A number falls, a request travels, a part opens. It plays once, starts when it
    comes into view and rests on the finished state, which is also what reduced motion, print and a
    screenshot show. Animate `transform` and `opacity`, reserve the final size so nothing shifts, and give
    anything that moves for more than 5 seconds a Pause control.

## Ambient motion and backgrounds

15. **At most one moving background in view.** It pauses off screen and stands still under reduced motion.
16. **Backgrounds stay behind.** Grid lines near 6 to 8% ink, grain 4 to 8%. Measure text contrast on the
    busiest part.
17. **Carry the main image down the page** *(default)* instead of adding new decoration for each section.
18. **Hover is a bonus.** Mouse and pen only, and small: a tilt of 5° or a pull of 6px at most. Touch and
    keyboard get a still equivalent.

## Type roles

19. **Three roles, one job each.** `--ui-font-display` for headlines and big numbers, `--ui-font-text` for reading
    and controls, `--ui-font-label` for labels, data and code. Two roles may share a face. Technical uses IBM Plex
    Sans for the first two and IBM Plex Mono for the third.
20. **Large type needs its own setting.** Tighter tracking and leading, balanced line breaks, and a real weight:
    never a synthesised bold or italic.
21. **Swap without a jump.** `font-display: swap`, with a fallback scaled to the web font's width (`size-adjust`,
    `ascent-override`, `descent-override`). Numbers that change use tabular digits over a reserved width.

## Smooth scrolling

22. **Leave the scroll alone.** Native scrolling is right for nearly every page. If a site eases the wheel, it
    moves the window's real scroll position, only for a fine pointer and only without reduced motion. Touch,
    keys, zoom, sideways wheel and inner scroll areas stay native. Anchor links still work: give each target a
    `scroll-margin-top` that clears a sticky header, and move focus to it.

## Discoverability

The checks and the reasons are in [web discoverability](web-discoverability.md).

23. **The words are in the HTML.** Every headline, demo step, stat and answer is text in the
    server-rendered HTML, once; animation decorates it after mount. Google renders JavaScript but
    recommends server-side or pre-rendering because not all bots run it. Nothing that matters
    lives only in a canvas or `::before`.
24. **One h1, real headings, real links.** The hero title is the page's only `h1`; sections are
    `h2`, cards and questions `h3`, with no skipped level (keep visual size independent from semantic
    heading level). Anything that navigates is an `<a href>`.
25. **A real head.** A unique title (specific first, brand last, under about 60 characters), a
    one- or two-sentence description, an absolute canonical without view-state parameters, and
    Open Graph and Twitter tags. Put them in the server HTML; a canonical set by JavaScript must
    match the HTML one.
26. **Markup says only what the page shows.** JSON-LD describes visible content: the offer carries
    the Pricing section's price, the FAQ markup is built from the visible questions, and ratings
    appear only if real ones are on the page. Structured data is not required for AI features, and
    Google stopped showing FAQ rich results on 7 May 2026; keep the markup honest and cheap rather
    than chase rich results.
27. **Answers stand alone.** Each FAQ answer's first sentence answers the question and names the
    product instead of "it", so it reads correctly when quoted on its own. Write for people: Google
    says chunking or rewriting pages for AI is unnecessary.
28. **State a stance for every AI crawler.** `robots.txt` names each search, user-triggered and
    training crawler in its own group with a comment; default allow-all for marketing pages,
    search-only for original writing. A crawler obeys only the most specific group that names it,
    so private paths repeat in every group. Google-Extended does not affect Google Search or AI
    Overviews; user-triggered agents may not follow robots.txt at all.
29. **A sitemap with honest dates; llms.txt as a courtesy.** `sitemap.xml` lists the site's own
    indexable URLs with `lastmod` from real changes (Google ignores priority and changefreq).
    `llms.txt` follows llmstxt.org; Google Search does not read it, other tools may.
30. **Fast by default: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms.** Preload only the hero's display
    face, and only where the swap moves something (`media="(min-width: 720px)"`): every preload
    competes with the page's own first requests. Motion waits until it is in view. Apply
    `content-visibility: auto` only to sections below the last in-page anchor; the content stays in
    the DOM.

## Figures on a web page

A figure on a landing page keeps quiet chrome (`chrome="quiet"` on `Figure`): no Open canvas button, and a
legend only when there are two or more kinds of line. It takes the page's faces and roles, so it already
matches.

## Sources

- Self-Made Web Designer, [6 EASY Tips to 10x Any Site's Design](https://www.youtube.com/watch?v=pbhLsV-Dyho) (rules 2 to 6, 12, 15 to 17) and [The Only 5 Web Design Skills That Actually Matter](https://www.youtube.com/watch?v=vbFn0C-pvis) (rules 1, 7 to 10, 13)
- RoboNuggets, [25 Tricks to Level Up Claude Design](https://www.youtube.com/watch?v=_SVU3oC4JX8) (rules 11, 13, 14, 18)
- Chase AI, [GPT 6 Astra + Blender](https://www.youtube.com/watch?v=RhGiG-yZP-c) (rules 3, 14, 15, 17)
- web.dev, [Web Vitals](https://web.dev/articles/vitals), [fonts](https://web.dev/articles/font-best-practices) and [content-visibility](https://web.dev/articles/content-visibility) (rules 21, 30)
- Search and crawler sources are listed in [web discoverability](web-discoverability.md#sources) (rules 23 to 29)
