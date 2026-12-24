// @vitest-environment node
// The real server path: no window, no document, so useIsoLayoutEffect is useEffect and every
// `typeof window` guard takes its server branch. Each entry's main component must render to a string
// without throwing and without React warning.
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { Connector, Defs, Figure, Node } from "../src";
import { NoteCard, Sorter, StepSlider } from "../src/article";
import { SpanChart } from "../src/charts";
import { DeckPlayer } from "../src/deck";
import { DocsLayout, DocsMarkdown } from "../src/docs";
import { ObjectScene } from "../src/objects";
import { SlideStarter } from "../src/presentations";
import { Ticker } from "../src/play";
import { PRESETS } from "../src/presets/registry";
import { renderStatic } from "../src/static";
import { aiStack } from "./fixtures/aiStack";
import { harnessLevels, notes, teamNeeds } from "./fixtures/articleParts";

const drawing = (
  <>
    <Defs id="ssr" />
    <Node x={16} y={16} w={120} h={40} label="A" />
    <Node x={200} y={16} w={120} h={40} label="B" />
    <Connector
      points={[
        [136, 36],
        [200, 36],
      ]}
      defs="ssr"
      kind="request"
    />
  </>
);

const entries: Record<string, () => ReactElement> = {
  uipack: () => (
    <Figure viewBox="0 0 336 72" title="A figure" alt="Two nodes">
      {drawing}
    </Figure>
  ),
  "uipack/presets": () => {
    const { render, spec } = PRESETS.agentLoop as { render: (s: unknown) => ReactElement; spec: unknown };
    return render(spec);
  },
  "uipack/presentations": () => (
    <SlideStarter
      slide={{
        id: "opening",
        layout: "opening",
        title: "Opening",
        description: "A thesis and context.",
        content: { eyebrow: "Eyebrow", headline: ["Design the slide.", "Plan what you say."], context: "Context." },
        speech: { say: "Say it.", delivery: "Slowly.", next: "Next." },
        footer: { label: "UIPACK", page: "01 / 01" },
      }}
    />
  ),
  "uipack/objects": () => <ObjectScene kind="contact" label="Contact inbox" />,
  "uipack/docs": () => (
    <DocsLayout
      productTitle="Product"
      productHref="/"
      sections={[{ title: "Start", items: [{ title: "Docs", href: "/docs" }] }]}
      activeHref="/docs"
    >
      <DocsMarkdown source={"# Overview\n\nA paragraph.\n\n## First step\n\n- one\n- two\n"} />
    </DocsLayout>
  ),
  "uipack/charts": () => <SpanChart {...aiStack} />,
  "uipack/article": () => (
    <>
      <NoteCard {...notes.prefillVsDecode} />
      <Sorter {...teamNeeds} />
      <StepSlider {...harnessLevels} />
    </>
  ),
  "uipack/deck": () => (
    <DeckPlayer
      id="ssr-deck"
      title="Deck"
      slides={[{ id: "s1", title: "Opening", role: "answer", render: () => <div>Hello</div> }]}
    />
  ),
  "uipack/play": () => <Ticker value={392} />,
};

describe("server render of each entry's main component", () => {
  let errors: unknown[][];
  beforeEach(() => {
    errors = [];
    vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(args));
  });
  afterEach(() => vi.restoreAllMocks());

  it("runs with no DOM", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  for (const [entry, element] of Object.entries(entries)) {
    it(entry, () => {
      const html = renderToString(element());
      expect(html.length).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });
  }

  it("uipack/static", () => {
    const svg = renderStatic({ children: drawing, viewBox: "0 0 336 72", title: "T", alt: "alt" }, { theme: "dark" });
    expect(svg.startsWith("<svg xmlns=")).toBe(true);
    expect(errors).toEqual([]);
  });

  it("covers every package entry", () => {
    const covered = [...Object.keys(entries), "uipack/static"].map((e) =>
      e === "uipack" ? "index" : e.slice("uipack/".length),
    );
    return import("../scripts/entries").then(({ entries: all }) => expect(covered.sort()).toEqual(Object.keys(all).sort()));
  });
});
