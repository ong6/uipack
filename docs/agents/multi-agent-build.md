# Multi-agent build

How a lead agent splits a website across subagents so the result reads as one site. For one page, don't:
one agent with the [quickstart](quickstart.md) is faster and more consistent.

## Who owns what

| The lead | Each subagent |
| --- | --- |
| The brand inputs and the site's `STYLE.md` | One page, or one section of a long page, in the files its brief names |
| The shell: header, footer, theme, page width | The words and parts inside its section |
| The list of sections, their order and which facts each carries | Its own screenshots and self-check |
| Putting it together, the review and the final check | A report of what it chose, wrote locally or could not do |

Two subagents never write the same file.

## The lead's steps

1. **Brand and spec.** Set the inputs. A site with several pages also gets a short `STYLE.md`
   ([site specs](../specs/README.md)).
2. **Shell first.** Build and look at the header, footer, theme and one empty page before anyone starts.
3. **Section list.** For each page: the sections in order, what each must make the reader believe, its facts,
   its owner and its files. Give each fact to one section, so no number repeats.
4. **Brief.** Fill one [brief](subagent-brief.md) for each subagent. Independent sections run in parallel.
5. **Put it together,** then read the page from top to bottom as a visitor. Look for one main action, one
   memorable moment, sections that vary, and no fact twice.
6. **Check** the finished page yourself ([quickstart check](quickstart.md#7-check-before-you-finish), and
   [tier 1](../grading/tier-1.md) when the job calls for a grade). Never rely on a pasted summary.

## What a subagent decides, and what it doesn't

It decides how its section is laid out, which parts it uses, and its words within the given facts. If no
part fits, it writes one in its own files with roles, and says so. The lead decides later whether that
part should be shared.

It does not change the brand inputs, the shell, the section list or another section's files, and it adds no
fact or font. If it needs a colour or a size the roles lack, it uses the nearest role and reports it.

## The hand-off

- The files changed, all of them on the brief's list.
- Screenshots at 1440 and 390, light and dark, from a browser it launched.
- The brief's checks, each with its result.
- What it chose, what it wrote locally, and what it could not do.

Send back a hand-off that is missing any of these.
