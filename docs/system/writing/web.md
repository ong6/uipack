# Web and landing copy

How to write a product, launch or announcement page: the goal, the hero, section heads, proof and
the FAQ. It adds to the [general writing rules](general.md). The layout is
[Landing layout](../layout/landing.md); the build steps are the [landing recipe](../../recipes/landing.md).

## Title form

The site's spec chooses the form of its hero headline and section heads (Technical: plain names of
a few words; [its writing style](../../specs/technical.md#writing-style)). The core ceilings:

- **Short spoken verdict** (a speaker in the room): the check stops at 6 words (`title-length`, `presented` mode).
- **Full-sentence claim** (read without its author: a pre-read, a forwarded deck, a figure): one sentence; the check stops at 14 words (`read-alone` mode).
- **Plain name** (a web section head, a docs heading): names what the reader gets, never a sentence; held to the headline slot's 14 words, not linted on the web yet.

## One goal

One primary action, the reader's own next step, with the same words wherever it appears.
When the facts' real action is an internal approval, that ask stays in the deck: budgets, pending
approvals and approvers' names stay off the page.

## The hero

- The headline says what the reader gets or what changed for them, in their words and with its scope ("on
  Android"); the line under it says how. Something real on the same screen proves it.
- An announcement page reads as one: "Pull requests check in about 7 minutes", never a metric
  label ("CI: median 18 → 7").
- No method sentence in a customer headline or subhead.

## Sections

- Heads name what the reader gets, in the form the spec chose ("Fewer crashes", "A slightly slower
  start", "Android only"), never the section's kind ("Features") and never a sentence crammed with
  numbers.
- The supporting line carries the number, once.
- Body copy is short: one idea per paragraph, at most three sentences.

## The reader's words

- No internal metrics (conversion rates, ticket counts) or tool names on a customer page: say what
  the customer notices ("cards that used to go missing now show up"; "tickets fell from 40 to 9"
  stays in the internal deck).
- A source becomes what it is to the reader ("our crash reports, 30 days before and after").
- Keep the trade-offs the reader will feel, as their own section (a higher error rate, a slower
  start).

## Widget wording

The words inside widgets (native HTML dialogs, toasts, command menus) are short and say what happened or what to do.

- **Toast:** what happened, past tense, one line ("Link copied", "Draft saved"). Undo is the only action a toast offers; never "Success!" or an exclamation mark.
- **Error:** what went wrong and the next step, beside the thing that failed ("Card declined. Try another card."). Never a toast, never "Oops" or "Something went wrong" alone.
- **Confirm dialog:** the title asks the question with its verb ("Delete this draft?"); the buttons repeat the verb ("Delete", "Keep it"), never "OK" and "Cancel". Say what can't be undone.
- **Empty state:** why it is empty and the one way to fill it ("No saved searches yet. Save one from any results page.").
- **Command menu:** the placeholder names what it searches ("Search docs", "Jump to a page"); an empty result repeats the query ("No results for “grade”.").
- **Button labels:** a verb and its object ("Copy link", "Download PDF"), sentence case.

## FAQ

Answer real objections in the asker's words. The answers and their structured data share one
source (`FAQ`, see [Web discoverability](../../web-discoverability.md)).

How the page comes together: [landing recipe](../../recipes/landing.md). The numbered web rules, with their
sources: [web principles](../../web-principles.md).
