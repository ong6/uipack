/* What Sprig draws: its plants, and its icons at the end.

   A plant is close up and fills its square, as a photo would, so it reads at 48px; the same drawing opens the plant's
   page. Its ground is a colour of the app (.sprig-fern and so on in phone.css), so it follows the theme and the phone's
   own bar can match it. Everything is on a square of 100. */
import type { ReactNode } from "react";
import type { Kind } from "./sprig";

type Point = readonly [number, number];
/** A bent line: where it starts, what it bends towards, where it ends. */
type Bend = readonly [Point, Point, Point];

const r = (n: number) => Math.round(n * 10) / 10;
/** The point at t (0 to 1) of a bent line, and the direction across it. */
function on([a, c, b]: Bend, t: number) {
  const u = 1 - t;
  const [x, y] = [0, 1].map((i) => u * u * a[i] + 2 * u * t * c[i] + t * t * b[i]);
  const [dx, dy] = [0, 1].map((i) => u * (c[i] - a[i]) + t * (b[i] - c[i]));
  const long = Math.hypot(dx, dy) || 1;
  return { x, y, nx: -dy / long, ny: dx / long };
}
/** A smooth closed shape through these points. */
function shape(points: Point[]) {
  const half = (p: Point, q: Point) => `${r((p[0] + q[0]) / 2)} ${r((p[1] + q[1]) / 2)}`;
  return `M${r(points[0][0])} ${r(points[0][1])}${points
    .slice(1)
    .map((p, i, rest) => `Q${r(p[0])} ${r(p[1])} ${rest[i + 1] ? half(p, rest[i + 1]) : `${r(p[0])} ${r(p[1])}`}`)
    .join("")}Z`;
}
/** A leaf along a bent line. `fat` is its width at each point, 0 to 1. Gives the leaf and the half in shade. */
function leaf(bend: Bend, width: number, fat: (t: number) => number) {
  const steps = Array.from({ length: 15 }, (_, i) => i / 14);
  const side = (s: number) =>
    steps.map((t): Point => {
      const p = on(bend, t);
      return [p.x + (p.nx * width * fat(t) * s) / 2, p.y + (p.ny * width * fat(t) * s) / 2];
    });
  return { whole: shape([...side(1), ...side(-1).reverse()]), half: shape([...side(1), ...side(0).reverse()]) };
}
const LANCE = (t: number) => Math.sin(Math.PI * t ** 0.75) ** 0.85;
const SWORD = (t: number) => (0.72 + 0.28 * Math.sin(Math.PI * t)) * Math.min(1, ((1 - t) * 4.5) ** 0.7);
const THICK = (t: number) => (1 - t) ** 0.62;

/** The same leaf again and again: where its stalk is, which way it points, how large, and which of the colours. */
type Pose = readonly [x: number, y: number, turn: number, size: number, tone: number];
const put = ([x, y, turn, size]: Pose) => `translate(${x} ${y}) rotate(${turn}) scale(${size})`;

/* ---------- Fern: fronds that arch over, each with its small leaves in pairs ---------- */
function frond(bend: Bend, pairs: number, long: number) {
  const sides = [-1, 1].map((s) =>
    Array.from({ length: pairs }, (_, i) => {
      const t = 0.1 + (0.9 * i) / pairs;
      const p = on(bend, t);
      const l = long * Math.min(1, 0.45 + t * 2) * (1 - t ** 2.4) + 2;
      // Leaning towards the tip, and drooping a little at the end.
      const [ax, ay] = [p.ny, -p.nx];
      const to: Point = [p.x + (p.nx * s * 0.9 + ax * 0.42) * l, p.y + (p.ny * s * 0.9 + ay * 0.42) * l + l * 0.12];
      const by: Point = [p.x + (p.nx * s * 0.62 + ax * 0.1) * l, p.y + (p.ny * s * 0.62 + ay * 0.1) * l];
      return leaf([[p.x, p.y], by, to], 5.4 * (1 - t * 0.45), LANCE).whole;
    }).join(""),
  );
  // The stem ends in a leaf of its own.
  const [a, c] = bend;
  const end = on(bend, 0.94);
  const tip = leaf(
    [
      [end.x, end.y],
      [end.x + end.ny * 4, end.y - end.nx * 4],
      [end.x + end.ny * 9, end.y - end.nx * 9 + 1],
    ],
    4,
    LANCE,
  ).whole;
  const half: Point = [r(a[0] + (c[0] - a[0]) * 0.94), r(a[1] + (c[1] - a[1]) * 0.94)];
  return { left: sides[0] + tip, right: sides[1], spine: `M${a}Q${half} ${r(end.x)} ${r(end.y)}` };
}
// prettier-ignore
const FERN: [Bend, number, number, string, string][] = [
  [[[50, 104], [30, 48], [-10, 34]], 13, 16, "#1b5a3c", "#154b31"],
  [[[52, 104], [72, 46], [110, 34]], 13, 16, "#1b5a3c", "#154b31"],
  [[[50, 104], [40, 34], [20, -8]], 14, 16, "#2a7548", "#20633b"],
  [[[52, 104], [60, 32], [82, -8]], 14, 16, "#2a7548", "#20633b"],
  [[[50, 108], [26, 72], [-8, 70]], 12, 15, "#3d8f56", "#2f7a47"],
  [[[52, 108], [76, 70], [110, 72]], 12, 15, "#3d8f56", "#2f7a47"],
  [[[51, 106], [56, 44], [44, 10]], 15, 17, "#5cad66", "#459653"],
];

/* ---------- Basil: broad glossy leaves in crossed pairs, seen from above ---------- */
const BASIL_LEAF = "M0 2C-20-2-34-20-33-42-32-64-16-84 0-98 16-84 32-64 33-42 34-20 20-2 0 2Z";
const BASIL_HALF = "M0 2C20-2 34-20 33-42 32-64 16-84 0-98 5-66-4-34 0 2Z";
const BASIL_VEINS =
  "M0 0C-3-34 4-66 0-92M-1-20C-12-26-20-34-25-46M0-40C-10-46-17-54-21-66M1-60C-6-65-10-71-13-79M-1-20C11-24 20-32 26-43M0-40C10-45 18-53 22-64M1-60C7-65 11-71 13-78";
// prettier-ignore
const BASIL: Pose[] = [
  [50, 54, -38, 0.66, 0], [50, 54, 44, 0.66, 0], [50, 54, 138, 0.66, 0], [50, 54, -136, 0.66, 0],
  [49, 52, -92, 0.62, 1], [51, 52, 90, 0.62, 1],
  [50, 54, 180, 0.52, 2], [50, 50, 2, 0.54, 2],
  [50, 51, -52, 0.3, 3], [50, 51, 122, 0.3, 3],
];
// prettier-ignore
const BASIL_TONES = [["#2f7a36", "#25652d", "#4b9148"], ["#4a9a3f", "#3a8335", "#7dbb62"], ["#6bb548", "#559e3c", "#a3d67c"], ["#9bd062", "#7fba4e", "#c4e79a"]];

/* ---------- Monstera: a heart, cut to the rib, with holes beside it ---------- */
/** One side of the leaf. The cuts run from the edge towards the rib, and up with the veins. */
const MONSTERA_SIDE =
  "M0 0C6 12 24 17 36 8 44 2 48-4 48-11Q48-14 44-14L23-16Q17-18 23-20L47-21Q52-21 53-26C55-33 56-38 54-45Q53-48 49-46L26-35Q19-33 24-38L48-52Q52-54 51-59C50-66 47-73 43-79Q41-82 38-79L26-57Q21-52 22-59L31-84Q33-89 29-93C26-97 22-100 18-103Q15-105 14-101L13-78Q11-71 10-78L11-104Q11-108 8-110L0-116Z";
const MONSTERA_HOLES = "M8-24q7-1 9 3-6 3-9-3ZM8-42q6-5 9-2-3 6-9 2ZM7-60q4-7 7-5 0 7-7 5Z";
const MONSTERA_VEINS =
  "M0 4V-108M0-6C14-6 26-3 38 2M0-22C16-26 32-28 50-31M0-40C14-48 30-56 48-63M0-60C10-70 22-82 31-92M0-80C4-90 8-100 9-108";
// prettier-ignore
const MONSTERA: Pose[] = [[96, 92, 24, 0.74, 0], [8, 40, -62, 0.66, 0], [40, 90, -8, 0.8, 1]];
// prettier-ignore
const MONSTERA_TONES = [["#1c5a40", "#164a35", "#2f7355"], ["#2f8a58", "#237349", "#74bd8b"]];

/* ---------- Aloe: thick leaves from one point, with pale spots ---------- */
// prettier-ignore
const ALOE: [Bend, number, number][] = [
  [[[44, 92], [14, 66], [-4, 22]], 21, 0], [[[56, 92], [86, 66], [104, 24]], 21, 0], [[[48, 94], [36, 50], [22, -2]], 21, 0], [[[54, 94], [68, 46], [80, 0]], 21, 0],
  [[[42, 98], [6, 86], [-10, 56]], 21, 1], [[[58, 98], [94, 86], [110, 58]], 21, 1], [[[50, 98], [49, 50], [52, 4]], 24, 1],
  [[[45, 102], [26, 74], [16, 34]], 23, 2], [[[56, 102], [76, 74], [84, 36]], 23, 2], [[[50, 106], [46, 74], [44, 40]], 25, 3],
];
// prettier-ignore
const ALOE_TONES = [["#3f7f74", "#316a61"], ["#5a9c8a", "#478676"], ["#79b69e", "#62a28b"], ["#97cdb2", "#7db99e"]];

/* ---------- Pothos: hearts on hanging stems, splashed with yellow ---------- */
const HEART = "M0 0C-6-12-24-16-36-4-48 10-42 40-26 60-16 73-6 84 0 96 6 84 16 73 26 60 42 40 48 10 36-4 24-16 6-12 0 0Z";
const HEART_HALF = "M0 0C6-12 24-16 36-4 48 10 42 40 26 60 16 73 6 84 0 96 4 64-4 32 0 0Z";
const SPLASH =
  "M-6 12C-14 4-28 6-36 16-26 14-22 24-8 26ZM-4 54C-12 50-20 52-24 58-16 60-10 66-4 76ZM-14 36C-20 34-26 36-30 40-24 42-18 42-14 36ZM6 30C14 20 28 16 38 22 34 30 18 32 6 44ZM8 58C14 52 20 50 26 52 20 60 12 64 7 70ZM12 6C18 2 24 2 28 6 22 10 16 10 12 6Z";
const POTHOS_STEMS = "M34-4C30 14 44 26 38 40 34 52 48 58 46 66M80-4C84 8 70 10 72 18 76 32 88 40 84 58";
// prettier-ignore
const POTHOS: Pose[] = [
  [38, 40, -52, 0.4, 0], [34, -8, 34, 0.5, 0], [84, 56, -6, 0.5, 0], [72, 12, 22, 0.56, 1], [38, 34, 40, 0.5, 1], [48, 62, 8, 0.56, 2],
];
// prettier-ignore
const POTHOS_TONES = [["#2c7440", "#215f33", "#b9c95f"], ["#469a4c", "#36833f", "#e2df7c"], ["#5cb055", "#489945", "#f2ea94"]];

/* ---------- Snake plant: upright blades, banded, with a yellow edge ---------- */
// prettier-ignore
const SNAKE: [Bend, number, number][] = [
  [[[36, 108], [26, 60], [30, 6]], 17, 0], [[[68, 108], [78, 60], [74, -4]], 17, 0], [[[20, 108], [6, 70], [10, 28]], 17, 1], [[[84, 108], [98, 70], [92, 24]], 17, 1],
  [[[50, 108], [54, 50], [50, -8]], 20, 2], [[[34, 110], [26, 80], [30, 40]], 19, 3], [[[68, 110], [76, 84], [71, 48]], 19, 3],
];
// prettier-ignore
const SNAKE_TONES = [["#d2c25a", "#245c48", "#3f7f63"], ["#dccd66", "#2a6a50", "#4b9070"], ["#e8d96f", "#2f7a5a", "#63a884"], ["#f3e683", "#3a8a65", "#7dbd97"]];

/* ---------- Pilea: coins on thin stalks, with a pale dot where the stalk is ---------- */
// prettier-ignore
const PILEA: [x: number, y: number, size: number, tone: number][] = [
  [20, 18, 15, 0], [76, 14, 17, 0], [94, 46, 15, 0], [4, 50, 14, 0], [48, 14, 15, 1], [22, 78, 16, 1], [84, 76, 18, 1], [28, 44, 18, 2], [70, 42, 18, 2], [50, 68, 21, 3],
];
/** From the stalk to the edge. */
const PILEA_VEINS =
  "M0 0V.95M0 0C.2.3.4.55.55.75M0 0C-.2.3-.4.55-.55.75M0 0C.3.1.55.2.8.3M0 0C-.3.1-.55.2-.8.3M0 0C.25-.15.45-.25.65-.3M0 0C-.25-.15-.45-.25-.65-.3M0 0V-.55";
// prettier-ignore
const PILEA_TONES = [["#2f7f4c", "#21643a"], ["#439a55", "#2f7f43"], ["#5cb262", "#43964c"], ["#7cc873", "#5cab58"]];

/* ---------- Peace lily: a white hood round a cream spike, over dark leaves ---------- */
// prettier-ignore
const LILY_LEAVES: [Bend, number, number][] = [
  [[[40, 106], [14, 60], [-8, 40]], 26, 0], [[[62, 106], [90, 60], [110, 36]], 26, 0], [[[54, 106], [70, 40], [96, 2]], 24, 0], [[[44, 106], [28, 44], [2, 6]], 24, 1],
  [[[36, 108], [10, 84], [-10, 78]], 24, 2], [[[66, 108], [92, 82], [110, 82]], 24, 2],
];
// prettier-ignore
const LILY_TONES = [["#1f5b45", "#184b39", "#387a5f"], ["#2b7354", "#215f45", "#4d9674"], ["#3b8d63", "#2e7852", "#6bb289"]];
const HOOD = "M0 0C-22-6-32-28-28-50-24-72-8-84 4-104 12-84 28-70 30-48 31-26 20-6 0 0Z";
const HOOD_HALF = "M0 0C20-6 31-26 30-48 28-70 12-84 4-104 6-70-4-34 0 0Z";
// prettier-ignore
const LILY: Pose[] = [[66, 58, 24, 0.5, 0], [42, 84, -8, 0.68, 0]];

/* ---------- Any other plant: plain broad leaves up one stem ---------- */
const OTHER_STEM = "M50 110C46 84 54 60 50 20";
// prettier-ignore
const OTHER: [Bend, number, number][] = [
  [[[50, 88], [20, 78], [-8, 92]], 34, 0], [[[50, 82], [80, 70], [108, 82]], 34, 0], [[[50, 62], [26, 40], [-4, 38]], 34, 1], [[[51, 54], [76, 30], [106, 30]], 34, 1],
  [[[50, 36], [36, 10], [12, -8]], 28, 2], [[[50, 30], [62, 6], [84, -10]], 26, 2], [[[50, 26], [46, 8], [50, -8]], 12, 3],
];
// prettier-ignore
const OTHER_TONES = [["#2c7550", "#22603f", "#4f9670"], ["#3f9160", "#307a4d", "#74b88b"], ["#5aab70", "#46935b", "#98d0a4"], ["#8fcb83", "#73b56c", "#b9e3ad"]];

const bladed = (leaves: [Bend, number, number][], tones: string[][]) =>
  leaves.map(([bend, width, tone], i) => {
    const l = leaf(bend, width, LANCE);
    const [lit, shade, vein] = tones[tone];
    const [a, c, b] = bend;
    return (
      <g key={i}>
        <path d={l.whole} fill={lit} />
        <path d={l.half} fill={shade} />
        <path d={`M${a}Q${c} ${b}`} fill="none" stroke={vein} strokeWidth="0.9" />
      </g>
    );
  });
const veined = (poses: Pose[], tones: string[][], [whole, half, veins]: string[], stroke: number) =>
  poses.map((pose, i) => {
    const [lit, shade, vein] = tones[pose[4]];
    return (
      <g key={i} transform={put(pose)}>
        <path d={whole} fill={lit} />
        <path d={half} fill={shade} />
        <path d={veins} fill="none" stroke={vein} strokeWidth={stroke} strokeLinecap="round" />
      </g>
    );
  });

/** An empty pot, where there is no plant. */
const POT = (
  <>
    <path d="M17 52C24 62 76 62 83 52L74 110H26Z" fill="#c9714f" />
    <path d="M50 60C66 60 79 57 83 52L74 110H50Z" fill="#b05c3d" />
    <path d="M8 32V48C8 54 27 60 50 60S92 54 92 48V32Z" fill="#dc8561" />
    <path d="M50 60C73 60 92 54 92 48V32H50Z" fill="#c9714f" />
    <ellipse cx="50" cy="32" rx="42" ry="12" fill="#ea9d7b" />
    <ellipse cx="50" cy="33" rx="36" ry="9" fill="#4a3428" />
    <path
      d="M22 35c8-3 15-3 20 0M46 38c9-3 17-3 23-1M55 30c6-2 12-2 17 0M30 29c4-1 8-1 11 0"
      fill="none"
      stroke="#6b4e3d"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </>
);

const ART: Record<Kind | "pot", ReactNode> = {
  pot: POT,
  fern: FERN.map(([bend, pairs, long, lit, shade], i) => {
    const f = frond(bend, pairs, long);
    return (
      <g key={i}>
        <path d={f.left} fill={lit} />
        <path d={f.right} fill={shade} />
        <path d={f.spine} fill="none" stroke={shade} strokeWidth="1.2" />
      </g>
    );
  }),
  basil: veined(BASIL, BASIL_TONES, [BASIL_LEAF, BASIL_HALF, BASIL_VEINS], 1.8),
  monstera: MONSTERA.map((pose, i) => {
    const [lit, shade, vein] = MONSTERA_TONES[pose[4]];
    return (
      <g key={i} transform={put(pose)}>
        <path d={MONSTERA_SIDE + MONSTERA_HOLES} fill={shade} fillRule="evenodd" />
        <path d={MONSTERA_SIDE + MONSTERA_HOLES} fill={lit} fillRule="evenodd" transform="scale(-1 1)" />
        {[1, -1].map((s) => (
          <path
            key={s}
            d={MONSTERA_VEINS}
            transform={`scale(${s} 1)`}
            fill="none"
            stroke={vein}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }),
  aloe: ALOE.map(([bend, width, tone], i) => {
    const l = leaf(bend, width, THICK);
    const [lit, shade] = ALOE_TONES[tone];
    return (
      <g key={i}>
        <path d={l.whole} fill={lit} />
        <path d={l.half} fill={shade} />
        {[0.3, 0.42, 0.54, 0.66, 0.78].map((t, k) => {
          const p = on(bend, t);
          const s = (k % 2 ? 0.2 : -0.18) * width * THICK(t);
          return (
            <circle
              key={t}
              cx={r(p.x + p.nx * s)}
              cy={r(p.y + p.ny * s)}
              r={r(1.1 * THICK(t) + 0.2)}
              fill="#e3f4e4"
              opacity="0.8"
            />
          );
        })}
      </g>
    );
  }),
  pothos: (
    <>
      <path d={POTHOS_STEMS} fill="none" stroke="#7a9a45" strokeWidth="2.2" strokeLinecap="round" />
      {POTHOS.map((pose, i) => {
        const [lit, shade, splash] = POTHOS_TONES[pose[4]];
        return (
          <g key={i} transform={put(pose)}>
            <path d={HEART} fill={lit} />
            <path d={HEART_HALF} fill={shade} />
            <path d={SPLASH} fill={splash} />
          </g>
        );
      })}
    </>
  ),
  snake: SNAKE.map(([bend, width, tone], i) => {
    const [edge, dark, band] = SNAKE_TONES[tone];
    return (
      <g key={i}>
        <path d={leaf(bend, width, SWORD).whole} fill={edge} />
        <path d={leaf(bend, width * 0.68, (t) => SWORD(Math.min(1, t * 1.03))).whole} fill={dark} />
        {Array.from({ length: 9 }, (_, k) => {
          const p = on(bend, 0.14 + k * 0.085);
          const w = width * 0.3 * SWORD(0.14 + k * 0.085);
          const [x, y] = [r(p.x), r(p.y)];
          return (
            <path
              key={k}
              d={`M${r(x - w)} ${y}l${r(w * 0.7)}-1.6 ${r(w * 0.6)} 1.4 ${r(w * 0.7)}-1.8`}
              fill="none"
              stroke={band}
              strokeWidth="1.8"
            />
          );
        })}
      </g>
    );
  }),
  pilea: PILEA.map(([x, y, size, tone], i) => {
    const [lit, shade] = PILEA_TONES[tone];
    return (
      <g key={i}>
        <path
          d={`M${x} ${y - size * 0.2}Q${(x + 50) / 2 + (x - 50) * 0.2} ${(y + 108) / 2} 50 108`}
          fill="none"
          stroke="#6b8f4c"
          strokeWidth="1.5"
        />
        <circle cx={x} cy={y} r={size} fill={shade} />
        <circle cx={x} cy={y - size * 0.05} r={size * 0.94} fill={lit} />
        <path
          d={PILEA_VEINS}
          transform={`translate(${x} ${r(y - size * 0.2)}) scale(${size})`}
          fill="none"
          stroke={shade}
          strokeWidth="0.07"
          strokeLinecap="round"
        />
        <circle cx={x} cy={y - size * 0.2} r={size * 0.13} fill="#eef7cf" />
      </g>
    );
  }),
  lily: (
    <>
      {bladed(LILY_LEAVES, LILY_TONES)}
      {LILY.map((pose, i) => (
        <g key={i}>
          <path d={`M${pose[0]} ${pose[1]}L50 110`} stroke="#6fa86b" strokeWidth="2.4" />
          <g transform={put(pose)}>
            <path d={HOOD} fill="#ffffff" />
            <path d={HOOD_HALF} fill="#e4ecea" />
            <path d="M0-14C-1-26 0-38 2-50" stroke="#ecd07a" strokeWidth="9" strokeLinecap="round" fill="none" />
          </g>
        </g>
      ))}
    </>
  ),
  other: (
    <>
      <path d={OTHER_STEM} fill="none" stroke="#5d8f4e" strokeWidth="3" strokeLinecap="round" />
      {bladed(OTHER, OTHER_TONES)}
    </>
  ),
};

/** One plant. `state` is how it stands: "late" hangs and is dry, "wet" was watered today. */
export const Portrait = ({
  kind,
  state,
  className = "",
  ...rest
}: {
  kind: Kind | "pot";
  state?: "late" | "wet";
  className?: string;
  /** See `usePages`: the address of the page this picture opens. */
  "data-carry"?: string;
}) => (
  // The ground is behind the drawing and not in it, so the plant can dry and the ground stays as it is.
  <span {...rest} className={`sprig-portrait sprig-${kind} ${className}`} data-state={state} aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <g className="sprig-leaves">{ART[kind]}</g>
      {/* Beads on the leaves. They are always there, and show when it is watered. */}
      {kind !== "pot" && (
        <g className="sprig-drops">
          {BEADS[kind].map(([x, y, size]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <circle r="4" fill="#ffffff" opacity="0.62" />
              <path d="M-2.4 .4A2.5 2.5 0 0 1 .4-2.4" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
    </svg>
  </span>
);
/** Each on a leaf, and none on the ground behind it. */
// prettier-ignore
const BEADS: Record<Kind, (readonly [x: number, y: number, size: number])[]> = {
  fern: [[15, 84, 1.1], [71, 73, 0.8], [41, 79, 1.1], [43, 61, 0.6], [60, 84, 0.8], [58, 32, 0.6], [49, 47, 0.8]],
  basil: [[8, 43, 1.1], [84, 83, 0.8], [37, 83, 1.1], [30, 49, 0.6], [69, 51, 0.8], [54, 59, 0.6], [36, 23, 0.8]],
  monstera: [[8, 26, 1.1], [86, 82, 0.8], [32, 45, 1.1], [29, 63, 0.6], [68, 78, 0.8], [52, 54, 0.6], [39, 31, 0.8]],
  aloe: [[8, 47, 1.1], [82, 80, 0.8], [32, 78, 1.1], [35, 51, 0.6], [69, 49, 0.8], [56, 59, 0.6], [50, 38, 0.8]],
  pothos: [[14, 23, 1.1], [84, 73, 0.8], [45, 35, 1.1], [32, 76, 0.6], [65, 61, 0.8], [52, 18, 0.6], [42, 62, 0.8]],
  snake: [[28, 74, 1.1], [76, 43, 0.8], [51, 30, 1.1], [49, 56, 0.6], [75, 26, 0.8], [52, 75, 0.6], [30, 32, 0.8]],
  pilea: [[8, 42, 1.1], [85, 61, 0.8], [35, 53, 1.1], [31, 71, 0.6], [69, 57, 0.8], [58, 84, 0.6], [37, 37, 0.8]],
  other: [[14, 84, 1.1], [84, 73, 0.8], [24, 46, 1.1], [78, 38, 0.6], [70, 78, 0.8], [30, 82, 0.6], [29, 12, 0.8]],
  lily: [[8, 54, 1.1], [90, 73, 0.8], [16, 36, 1.1], [15, 77, 0.6], [76, 64, 0.8], [70, 81, 0.6], [89, 53, 0.8]],
};

/* ==================== Icons ==================== */
const Icon = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <svg className={`uipack-mobile-icon ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);
export const DROP = (
  <Icon className="sprig-drop">
    <path d="M12 2.5c4.3 4.9 6.6 8.5 6.6 11.7a6.6 6.6 0 0 1-13.2 0C5.4 11 7.7 7.4 12 2.5Z" />
  </Icon>
);
export const PENCIL = (
  <Icon>
    <path d="M4.5 19.5 5.5 15 16 4.5 19.5 8 9 18.5ZM13.5 7 17 10.5" />
  </Icon>
);
export const PLUS = (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
/* The places. In the tab bar .sprig-fill is filled on the one on screen, and .sprig-cut stays visible on it. */
export const CALENDAR = (
  <Icon>
    <rect className="sprig-fill" x="4" y="5.5" width="16" height="14.5" rx="3.5" />
    <path d="M8.5 3.5v3M15.5 3.5v3" />
    <path className="sprig-cut" d="M5 10.5h14" />
  </Icon>
);
export const LEAF = (
  <Icon>
    <path className="sprig-fill" d="M6.5 17.5C3 10.5 8.5 4 20 4c.5 11-5.5 17-13.5 13.5Z" />
    <path d="M4 20.5 6.5 17.5" />
    <path className="sprig-cut" d="M8 15.5 14 10" />
  </Icon>
);
export const SLIDERS = (
  <Icon>
    <path d="M4 7.5h16M4 16.5h16" />
    <circle className="sprig-knob sprig-fill" cx="15" cy="7.5" r="2.8" />
    <circle className="sprig-knob sprig-fill" cx="9" cy="16.5" r="2.8" />
  </Icon>
);
