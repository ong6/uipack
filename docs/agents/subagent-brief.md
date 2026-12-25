# Subagent brief

The brief a lead gives one subagent building one page or section ([multi-agent build](multi-agent-build.md)).
Copy the block and fill every `<…>`.

```text
You are building one section of a website that uses UiPack. Work only in the files listed below.

READ
- node_modules/uipack/docs/agents/quickstart.md. For a figure, also
  node_modules/uipack/skills/uipack-diagram/SKILL.md.
- The site's look: <path to STYLE.md, or "the brand inputs in <file>">. It wins over the quickstart.

THE SECTION
- <section id> on <route>, <n of N>. Before it: <section>. After it: <section>.
- It must make the reader believe: <one sentence>.
- Facts and copy source: <path or pasted facts>. Use only these. Facts used elsewhere, not to repeat: <list>.
- Voice: <two or three words, or the STYLE.md heading>.
- Parts that already fit: <for example StatTiles, SeriesChart>. Others are fine.
- Render it inside <shell file or route>. The lead owns the header, footer, theme and page width.

DECIDE YOURSELF
- The section's layout, its parts and its words.
- A small missing value: use the nearest role and report it.
- A missing part: write it in your own files, with roles, and report it.

DO NOT
- Change the brand inputs, the shell, the section list or another section's files.
- Add a font, or a fact, number or name that is not in the source.
- Leave a TODO in the code.

HAND BACK
- Files you may create or change: <exact paths>.
- Screenshots: <section-id>-1440-light, -1440-dark, -390-light and -390-dark .png in <dir>, from a
  headless browser you launch yourself.
- The check at the end of the quickstart, line by line, with the result of each.
- What you chose, what you wrote locally, and what you could not do. If you could not render it, say so.
```

Give the facts as a file or in full, not as a summary: the subagent copies numbers and qualifiers exactly.
