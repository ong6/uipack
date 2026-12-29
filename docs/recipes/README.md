# Recipes

One recipe per page type: how to think about the page, which parts and template to use, and what to
check. For an ordinary page the [quickstart](../agents/quickstart.md) is enough on its own; come here
when you want the reasoning.

| Page type | Recipe | Start from |
| --- | --- | --- |
| Landing, product, launch | [landing.md](landing.md) | `templates/landing.tsx` |
| Dashboard, app page | [dashboard.md](dashboard.md) | `templates/dashboard.tsx` |
| Phone app, in a native shell or on the home screen | [phone-app.md](phone-app.md) | `templates/phone.tsx` |
| Documentation, article | [documentation.md](documentation.md) | `templates/article.tsx`, or `DocsLayout` |
| Deck | [deck-slide.md](deck-slide.md) | `starterDeck(template)` from `uipack/deck` |

The templates ship in the package, in `node_modules/uipack/templates`: a `.tsx` file and a `.css` file each. Copy
both. You own the copy, so change anything.

Every recipe goes the same way:

1. Write down what the reader should believe or be able to do.
2. Gather the facts you were given. Drop any section you have none for.
3. Copy the template, then change its order, words and figure to suit.
4. Set the [brand inputs](../theming.md#inputs), or follow the site's `STYLE.md`.
5. Look at it at 1440 and 390, light and dark, and fix what you see.
