import { render } from "@testing-library/react";
import { enhanceLayerStack, enhanceSpanChart, LayerStack, SpanChart } from "../src/charts";
import { LineChart, niceTicks } from "../src/deck";
import { docsSearchEntries, extractDocsHeadings } from "../src/docs";

describe("scale and chart edge cases", () => {
  test("niceTicks returns a safe fallback for non-finite bounds", () => {
    expect(niceTicks(Infinity, -Infinity, 4)).toEqual({ domain: [0, 1], ticks: [0, 0.5, 1] });
    expect(niceTicks(Number.NaN, 10)).toEqual({ domain: [0, 1], ticks: [0, 0.5, 1] });
    expect(niceTicks(-1e308, 1e308).ticks.length).toBeGreaterThan(0);
  });

  test("LineChart renders without hanging when series are empty or all null", () => {
    const { container: empty } = render(<LineChart x={[]} series={[]} width={600} height={360} />);
    expect(empty.querySelector("svg")).not.toBeNull();

    const { container: allNull } = render(
      <LineChart x={["Q1", "Q2"]} series={[{ name: "A", values: [null, null] }]} width={600} height={360} />,
    );
    expect(allNull.querySelector("svg")).not.toBeNull();
  });
});

describe("docs heading and search edge cases", () => {
  test("docsSearchEntries indexes lines immediately following h2 and h3 headings", () => {
    const md = [
      "# Page",
      "Opening text.",
      "## First",
      "Immediate h2 line.",
      "### Sub",
      "Immediate h3 line.",
    ].join("\n");
    const entries = docsSearchEntries(md, { title: "Guide", href: "/guide" });
    expect(entries.map((e) => [e.heading, e.text])).toEqual([
      ["", "Opening text."],
      ["First", "Immediate h2 line."],
      ["Sub", "Immediate h3 line."],
    ]);
  });

  test("extractDocsHeadings and docsSearchEntries ignore headings inside nested/extended code fences", () => {
    const md = [
      "# Guide",
      "## Real",
      "````markdown",
      "```bash",
      "## Fake heading inside nested fence",
      "```",
      "````",
      "Visible prose.",
      "## After",
      "After prose.",
    ].join("\n");
    expect(extractDocsHeadings(md).map((h) => h.title)).toEqual(["Guide", "Real", "After"]);
    const entries = docsSearchEntries(md, { title: "Guide", href: "/guide" });
    expect(entries.map((e) => [e.heading, e.text])).toEqual([
      ["", ""],
      ["Real", "Visible prose."],
      ["After", "After prose."],
    ]);
  });
});

describe("chart enhancement malformed hash handling", () => {
  test("enhanceSpanChart and enhanceLayerStack tolerate malformed percent-encoded hashes", () => {
    const prevHash = window.location.hash;
    window.history.replaceState(null, "", "#100%");
    try {
      const { container: spanBox } = render(
        <SpanChart
          id="edge-span"
          layers={[
            { id: "a", label: "Alpha", abbr: "ALP" },
            { id: "b", label: "Beta", abbr: "BET" },
          ]}
          items={[{ id: "item-1", name: "Item 1", primary: "a", featured: true }]}
        />,
      );
      const spanRoot = spanBox.firstElementChild as HTMLElement;
      const cleanupSpan = enhanceSpanChart(spanRoot);
      expect(spanRoot.hasAttribute("data-span-enhanced")).toBe(true);
      cleanupSpan();
      expect(spanRoot.hasAttribute("data-span-enhanced")).toBe(false);

      const { container: stackBox } = render(
        <LayerStack
          id="edge-stack"
          zones={[{ id: "z1", label: "Zone 1" }]}
          layers={[{ id: "b1", label: "Band 1", zone: "z1", summary: "Summary", href: "#100%" }]}
        />,
      );
      const stackRoot = stackBox.firstElementChild as HTMLElement;
      const cleanupStack = enhanceLayerStack(stackRoot);
      const link = stackRoot.querySelector('a[href="#100%"]') as HTMLAnchorElement;
      expect(link).not.toBeNull();
      expect(() => link.click()).not.toThrow();
      cleanupStack();
    } finally {
      window.history.replaceState(null, "", prevHash || "#");
    }
  });
});
