import type { ReactNode } from "react";
import { Explorable, useFontFloor } from "../../src";

// Explorable: a rule with a knob. Adapted from the interactive figures in Dan Hollick's Making
// Software (a squircle whose exponent you drag, a Bézier whose t you scrub). Made ours for an
// abstract subject: how the reliability of a chain of agent steps compounds. The numbers are
// arithmetic, not measurements: each step is assumed to succeed 95% of the time.

const P = 0.95;
const MAX = 20;
const pct = (n: number) => Math.round(100 * P ** n);

function Txt({
  x,
  y,
  size,
  children,
  anchor = "start",
  mono,
  bold,
  fill = "currentColor",
  muted,
}: {
  x: number;
  y: number;
  size: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  mono?: boolean;
  bold?: boolean;
  fill?: string;
  muted?: boolean;
}) {
  const fs = useFontFloor(size);
  return (
    <text
      x={x}
      y={y}
      fontSize={fs}
      textAnchor={anchor}
      fontFamily={mono ? "var(--uipack-mono)" : "var(--uipack-sans)"}
      letterSpacing={mono ? ".06em" : undefined}
      fontWeight={bold ? 600 : 400}
      fill={fill}
      fillOpacity={muted ? 0.72 : 1}
    >
      {children}
    </text>
  );
}

/** The chain: n step cells in rows of `perRow`, joined by short links. */
function Chain({
  n,
  x,
  y,
  pitch,
  cell,
  perRow,
}: {
  n: number;
  x: number;
  y: number;
  pitch: number;
  cell: number;
  perRow: number;
}) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i % perRow) * pitch;
        const cy = y + Math.floor(i / perRow) * (cell + 16);
        const link = i % perRow !== perRow - 1 && i < n - 1;
        return (
          <g key={i}>
            {link ? (
              <line
                x1={cx + cell}
                y1={cy + cell / 2}
                x2={cx + pitch}
                y2={cy + cell / 2}
                stroke="var(--uipack-token-request)"
                strokeWidth={1.25}
              />
            ) : null}
            <rect
              x={cx}
              y={cy}
              width={cell}
              height={cell}
              rx={4}
              fill="color-mix(in srgb, var(--uipack-token-request) 16%, var(--uipack-surface))"
              stroke="var(--uipack-token-request)"
              strokeWidth={1.25}
            />
            <Txt x={cx + cell / 2} y={cy + cell / 2 + 4} size={11} anchor="middle" mono>
              {i + 1}
            </Txt>
          </g>
        );
      })}
    </g>
  );
}

/** The result: one bar, the part that succeeds in the response hue, the rest hatched in the error hue. */
function ResultBar({
  n,
  x,
  y,
  w,
  h,
  id,
  big,
  failBelow,
}: {
  n: number;
  x: number;
  y: number;
  w: number;
  h: number;
  id: string;
  big: number;
  /** Narrow: the failure label goes under the bar, clear of the result. */
  failBelow?: boolean;
}) {
  const ok = P ** n;
  return (
    <g>
      <defs>
        <pattern id={id} width={6} height={6} patternUnits="userSpaceOnUse">
          <path d="M-1,7 L7,-1 M-1,1 L1,-1 M5,7 L7,5" stroke="var(--uipack-token-error)" strokeWidth={1} />
        </pattern>
      </defs>
      <Txt x={x} y={y - 14} size={big} bold>
        {`${pct(n)}%`}
      </Txt>
      <Txt x={x + big * 2.6} y={y - 14} size={11} mono muted>
        CHAIN SUCCEEDS
      </Txt>
      <Txt x={x + w} y={failBelow ? y + h + 22 : y - 14} size={11} mono anchor="end" fill="var(--uipack-token-error)">
        {`FAILS SOMEWHERE ${100 - pct(n)}%`}
      </Txt>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={`url(#${id})`} stroke="var(--uipack-token-error)" strokeOpacity={0.6} />
      <rect
        className="explore-bar"
        x={x}
        y={y}
        width={w * ok}
        height={h}
        rx={4}
        fill="color-mix(in srgb, var(--uipack-token-response) 34%, var(--uipack-surface))"
        stroke="var(--uipack-token-response)"
        strokeWidth={1.5}
      />
    </g>
  );
}

/** Every chain length at once, the chosen one ringed in the accent. */
function Curve({ n, x, y, w, h }: { n: number; x: number; y: number; w: number; h: number }) {
  const px = (k: number) => x + ((k - 1) / (MAX - 1)) * w;
  const py = (v: number) => y + h - v * h;
  return (
    <g>
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="currentColor" strokeOpacity={0.5} />
      <line x1={x} y1={y} x2={x} y2={y + h} stroke="currentColor" strokeOpacity={0.5} />
      <Txt x={x} y={y - 12} size={11} mono muted>
        SUCCESS
      </Txt>
      <Txt x={x - 8} y={y + 4} size={11} mono muted anchor="end">
        100
      </Txt>
      <Txt x={x - 8} y={y + h + 4} size={11} mono muted anchor="end">
        0
      </Txt>
      <Txt x={x + w} y={y + h + 22} size={11} mono muted anchor="end">
        {`STEPS 1–${MAX}`}
      </Txt>
      {Array.from({ length: MAX }, (_, i) => {
        const k = i + 1;
        return (
          <circle
            key={k}
            cx={px(k)}
            cy={py(P ** k)}
            r={3}
            fill={k <= n ? "var(--uipack-token-request)" : "none"}
            stroke={k <= n ? "none" : "currentColor"}
            strokeOpacity={0.45}
          />
        );
      })}
      <line x1={px(n)} y1={py(P ** n) + 8} x2={px(n)} y2={y + h} stroke="var(--uipack-accent)" strokeDasharray="3 3" />
      <circle cx={px(n)} cy={py(P ** n)} r={7} fill="none" stroke="var(--uipack-accent)" strokeWidth={2} />
    </g>
  );
}

const wide = (n: number) => {
  const pitch = Math.min(56, 1040 / MAX);
  return (
    <>
      <Txt x={40} y={56} size={11} mono muted>
        EACH STEP SUCCEEDS 95% OF THE TIME
      </Txt>
      <Chain n={n} x={40} y={76} pitch={pitch} cell={36} perRow={MAX} />
      <ResultBar n={n} x={40} y={216} w={600} h={48} id="explore-fail-wide" big={32} />
      <Curve n={n} x={760} y={176} w={320} h={168} />
    </>
  );
};

const narrow = (n: number) => (
  <>
    <Txt x={24} y={40} size={11} mono muted>
      EACH STEP 95%
    </Txt>
    <Chain n={n} x={24} y={56} pitch={31} cell={26} perRow={10} />
    <ResultBar n={n} x={24} y={180} w={312} h={40} id="explore-fail-narrow" big={26} failBelow />
    <Curve n={n} x={40} y={300} w={280} h={148} />
  </>
);

export function ExplorableFigure({ number }: { number: string }) {
  return (
    <Explorable
      number={number}
      eyebrow="Explorable"
      title="Every step you add multiplies the chance of failure"
      caption="Drag the slider to lengthen the chain. If each step succeeds 95% of the time on its own, six steps in a row succeed about three times in four, and twenty steps only about one time in three."
      viewBox="0 0 1120 400"
      narrowViewBox="0 0 360 500"
      alt="A chain of agent steps, each succeeding 95% of the time, with a bar for how often the whole chain succeeds and a dot for every chain length from 1 to 20. The longer the chain, the lower the bar."
      param={{ label: "Steps in the chain", min: 1, max: MAX, initial: 6 }}
      readout={(n) => `chain succeeds ${pct(n)}%`}
      render={wide}
      renderNarrow={narrow}
    />
  );
}
