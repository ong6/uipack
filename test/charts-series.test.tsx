import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SeriesChart, TrendSparkline } from "../src/charts";

const sampleSeries = [
	{
		id: "alpha",
		label: "Series A",
		points: [
			{ x: "2026-10-16", y: 0 },
			{ x: "2026-10-19", y: 1.4 },
			{ x: "2026-10-20", y: 2.8 },
		],
	},
	{
		id: "bench",
		label: "Benchmark",
		dashed: true,
		points: [
			{ x: "2026-10-16", y: 0 },
			{ x: "2026-10-19", y: -1.2 },
			{ x: "2026-10-20", y: -2.5 },
		],
	},
];

describe("uipack/charts SeriesChart & TrendSparkline", () => {
	it("renders SeriesChart on the server without DOM", () => {
		const html = renderToString(
			<SeriesChart
				title="Cumulative return"
				series={sampleSeries}
				formatValue={(v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`}
			/>,
		);
		expect(html).toContain("Cumulative return");
		expect(html).toContain("Series A");
		expect(html).toContain("+2.8%");
		expect(html).toContain("uipack-series__svg");
	});

	it("toggles series visibility via legend pills and supports keyboard scrubbing", () => {
		const { container } = render(
			<SeriesChart
				title="Performance"
				series={sampleSeries}
				formatValue={(v) => `${v.toFixed(1)}%`}
				signedValues
			/>,
		);

		const benchBtn = screen.getByRole("button", { name: "Benchmark" });
		expect(benchBtn).toHaveAttribute("aria-pressed", "true");

		fireEvent.click(benchBtn);
		expect(benchBtn).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		expect(benchBtn).toHaveAttribute("aria-pressed", "true");

		const svg = screen.getByRole("img", { name: "Performance" });
		const dateEl = () => container.querySelector(".uipack-series__date")?.textContent;

		fireEvent.keyDown(svg, { key: "Home" });
		expect(dateEl()).toBe("2026-10-16");
		fireEvent.keyDown(svg, { key: "ArrowRight" });
		expect(dateEl()).toBe("2026-10-19");
		fireEvent.keyDown(svg, { key: "Escape" });
		expect(dateEl()).toBe("Latest · 2026-10-20");
	});

	it("renders shaded area paths when area is enabled", () => {
		const { container } = render(
			<SeriesChart
				title="Drawdown"
				series={[
					{
						id: "dd",
						label: "Portfolio",
						area: true,
						points: [
							{ x: "2026-10-16", y: 0 },
							{ x: "2026-10-19", y: -4.2 },
							{ x: "2026-10-20", y: -6.5 },
						],
					},
				]}
			/>,
		);
		expect(container.querySelectorAll("linearGradient").length).toBeGreaterThan(0);
	});

	it("preserves user legend toggles when new series are added and paints highlighted path last", () => {
		const { container, rerender } = render(
			<SeriesChart title="Dynamic" series={sampleSeries} highlightedId="alpha" />,
		);

		const benchBtn = screen.getByRole("button", { name: "Benchmark" });
		fireEvent.click(benchBtn);
		expect(benchBtn).toHaveAttribute("aria-pressed", "false");

		rerender(
			<SeriesChart
				title="Dynamic"
				highlightedId="alpha"
				series={[
					...sampleSeries,
					{
						id: "extra",
						label: "Extra Series",
						points: [
							{ x: "2026-10-16", y: 0 },
							{ x: "2026-10-19", y: 0.5 },
							{ x: "2026-10-20", y: 1.1 },
						],
					},
				]}
			/>,
		);

		expect(screen.getByRole("button", { name: "Benchmark" })).toHaveAttribute(
			"aria-pressed",
			"false",
		);
		expect(screen.getByRole("button", { name: "Extra Series" })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		const paths = [...container.querySelectorAll("path.uipack-series__path")];
		expect(paths.at(-1)).toHaveClass("uipack-series__path--focus");
	});

	it("renders vertical event markers when marker x lies inside the domain", () => {
		const { container } = render(
			<SeriesChart
				title="With marker"
				series={sampleSeries}
				markers={[{ x: "2026-10-19", label: "Fees on" }]}
			/>,
		);
		expect(container.querySelector(".uipack-series__marker-line")).toBeInTheDocument();
		expect(container.querySelector(".uipack-series__marker-label")?.textContent).toBe("Fees on");
	});

	it("renders TrendSparkline with auto positive/negative tone and baseline", () => {
		const { container: posContainer } = render(
			<TrendSparkline values={[0, 1.2, 2.4]} baseline={0} label="Positive trend" />,
		);
		const posSvg = posContainer.querySelector("svg");
		expect(posSvg).toHaveClass("uipack-spark--pos");
		expect(posContainer.querySelector(".uipack-spark__base")).toBeInTheDocument();
		expect(posContainer.querySelector(".uipack-spark__line")).toBeInTheDocument();

		const { container: negContainer } = render(
			<TrendSparkline values={[0, -1.5, -3.1]} baseline={0} />,
		);
		expect(negContainer.querySelector("svg")).toHaveClass("uipack-spark--neg");
	});
});
