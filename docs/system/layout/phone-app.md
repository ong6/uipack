# Phone app layout

The `one-hand-app` archetype: screens held in one hand, in a native shell or opened from the home screen. This page
is the reference for its regions. The rules are in the [mobile style guide](../mobile.md) and the steps in the
[recipe](../../recipes/phone-app.md). A spec picks it with `layouts: { app: one-hand-app }`.

- **Archetype:** `one-hand-app`, for the `app` page type.
- **Grid:** one column, 20px at each side, 640px at most. Lists and pictures run from edge to edge.
- **Regions:** top bar, answer, evidence, rows, foot.
- **Section order:** the answer, what shows it is so, then the way to everything else.
- **Opening:** one sentence or number, in the largest type of the page.
- **Rendered by:** `uipack/mobile` (`MobileApp`, `AppBar`, `ActionDock`, `TabBar`, `List`, `BottomSheet`).

## Regions

| Region | Holds | Stays in view |
| --- | --- | --- |
| Top bar | Back, the page's name, two icons at most | Yes |
| Answer | What the reader came for | |
| Evidence | A picture, a chart or a few numbers behind the answer | |
| Rows | Everything else, one line each, most used first | |
| Foot | The main action, or the app's three to five places | Yes |

A short page leaves its space above the foot, not below it. Settings and lists have no answer: they start with rows.

## Page kinds

| Kind | Regions |
| --- | --- |
| Home | Answer (the newest or most urgent thing), rows, foot |
| Detail | Answer, evidence, rows, foot |
| List | Rows, in named groups when there are more than about ten |
| Question | The question as the page's largest words, the options, the foot |
| Working | A picture of what is being worked on, the time left, a bar |
| Settings | Rows only |
| Empty | What will be here, foot |

## Wider screens

A tablet shows the same column, centred. An app used mostly on tablets needs a layout of its own: its spec says
`custom`.
