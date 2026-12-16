import { useId } from "react";

export type TrendSparklineTone = "auto" | "pos" | "neg" | "accent" | "neutral";

export interface TrendSparklineProps {
	/** Ordered numeric values to plot left-to-right. */
	values: number[];
	/** SVG width in px (default 76). */
	width?: number;
	/** SVG height in px (default 22). */
	height?: number;
	/** Optional reference baseline value (e.g. 0). Drawn as a subtle dotted rule when provided. */
	baseline?: number;
	/** Color tone: "auto" picks positive/negative relative to baseline (or first value). */
	tone?: TrendSparklineTone;
	/** Subtle tinted area between curve and baseline (default true). */
	fill?: boolean;
	/** Line stroke width in px (default 1.5). */
	strokeWidth?: number;
	/** Accessible label; when omitted the sparkline is decorative (aria-hidden). */
	label?: string;
	className?: string;
}

function resolveToneClass(tone: TrendSparklineTone, values: number[], baseline?: number): string {
	if (tone !== "auto") return `uipack-spark--${tone}`;
	if (values.length === 0) return "uipack-spark--neutral";
	const last = values[values.length - 1];
	const ref = baseline ?? values[0];
	if (last > ref) return "uipack-spark--pos";
	if (last < ref) return "uipack-spark--neg";
	return "uipack-spark--neutral";
}

export function TrendSparkline({
	values,
	width = 76,
	height = 22,
	baseline,
	tone = "auto",
	fill = true,
	strokeWidth = 1.5,
	label,
	className,
}: TrendSparklineProps) {
	const gradId = useId();
	const finite = values.filter((v) => Number.isFinite(v));
	const toneClass = resolveToneClass(tone, finite, baseline);
	const rootClass = ["uipack-spark", toneClass, className].filter(Boolean).join(" ");

	if (finite.length < 2) {
		return (
			<svg
				className={rootClass}
				width={width}
				height={height}
				viewBox={`0 0 ${width} ${height}`}
				role={label ? "img" : undefined}
				aria-label={label}
				aria-hidden={label ? undefined : true}
			>
				<line
					className="uipack-spark__base"
					x1={2}
					x2={width - 2}
					y1={height / 2}
					y2={height / 2}
				/>
			</svg>
		);
	}

	const padX = 2.5;
	const padY = 3;
	const plotW = Math.max(1, width - padX * 2);
	const plotH = Math.max(1, height - padY * 2);

	let min = Math.min(...finite);
	let max = Math.max(...finite);
	if (baseline !== undefined && Number.isFinite(baseline)) {
		min = Math.min(min, baseline);
		max = Math.max(max, baseline);
	}
	const span = max - min || 1;

	const toX = (i: number) => padX + (i / (finite.length - 1)) * plotW;
	const toY = (v: number) => padY + ((max - v) / span) * plotH;

	const coords = finite.map((v, i) => [toX(i), toY(v)] as const);
	const linePath = coords
		.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
		.join(" ");

	const baseVal = baseline !== undefined && Number.isFinite(baseline) ? baseline : min;
	const baseY = toY(baseVal);
	const firstCoord = coords[0];
	const lastCoord = coords[coords.length - 1];
	const areaPath = `${linePath} L${lastCoord[0].toFixed(2)},${baseY.toFixed(2)} L${firstCoord[0].toFixed(2)},${baseY.toFixed(2)} Z`;

	return (
		<svg
			className={rootClass}
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			role={label ? "img" : undefined}
			aria-label={label}
			aria-hidden={label ? undefined : true}
		>
			{fill ? (
				<defs>
					<linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
						<stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
					</linearGradient>
				</defs>
			) : null}
			{baseline !== undefined && Number.isFinite(baseline) ? (
				<line
					className="uipack-spark__base"
					x1={padX}
					x2={width - padX}
					y1={Number(baseY.toFixed(2))}
					y2={Number(baseY.toFixed(2))}
				/>
			) : null}
			{fill ? <path className="uipack-spark__area" d={areaPath} fill={`url(#${gradId})`} /> : null}
			<path
				className="uipack-spark__line"
				d={linePath}
				fill="none"
				strokeWidth={strokeWidth}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle
				className="uipack-spark__dot"
				cx={Number(lastCoord[0].toFixed(2))}
				cy={Number(lastCoord[1].toFixed(2))}
				r={2}
			/>
		</svg>
	);
}
