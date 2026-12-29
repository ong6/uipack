# UiPack skills

One short skill for each job. They ship in the package, so what an agent reads matches the version the
site installed: `node_modules/uipack/skills/<skill>/SKILL.md`.

**An ordinary landing page, app page or article needs no skill.** Read the
[quickstart](../docs/agents/quickstart.md) and build.

| Skill | Job |
| --- | --- |
| [`uipack-page`](uipack-page/SKILL.md) | Build or restyle a page or a deck |
| [`uipack-phone`](uipack-phone/SKILL.md) | Design, build and check a phone app |
| [`uipack-diagram`](uipack-diagram/SKILL.md) | Draw a diagram |
| [`uipack-copy`](uipack-copy/SKILL.md) | Write or tighten the words |
| [`uipack-spec`](uipack-spec/SKILL.md) | Write or update a site's `STYLE.md` |
| [`uipack-review`](uipack-review/SKILL.md) | Review a finished page |

Several agents on one site: [multi-agent build](../docs/agents/multi-agent-build.md).

## Using them from another skill set

A host skill should pick the job, then read the matching `SKILL.md` from the installed package, a local clone,
or GitHub (`https://github.com/ong6/uipack/tree/main/skills`), in that order. Point at these files; don't
copy them.

## Adding or changing a skill

Keep the set small: one skill for each job. Each has frontmatter with `name` (the folder's name) and a
`description` that lists its triggers and a "Not for" clause. The body gives the order of work and links to the
docs for the rest. Send an ordinary build to the quickstart first. Add the skill to the table above.
