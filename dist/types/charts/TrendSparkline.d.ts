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
export declare function TrendSparkline({ values, width, height, baseline, tone, fill, strokeWidth, label, className, }: TrendSparklineProps): import("react").JSX.Element;
