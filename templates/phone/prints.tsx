/* The plants as cyanotypes: each lies on the sheet leaf by leaf, drawn by a few functions that bend a flat leaf along a
   stem. A leaf lets some light through, so two on top of each other print whiter than one, and a vein whiter than its leaf.
   One drawing serves every size, on a square of 100. */
import type { ReactNode } from "react";
import type { Kind } from "./sprig";

type Point = readonly [number, number];
interface Leaf {
  /** The outline. */
  d?: string;
  /** Stalks and midribs, then the fine veins: lines, whiter than the leaf. */
  rib?: string;
  veins?: string;
  /** How much light it stops, 0 to 1. A thick leaf stops more. */
  thick?: number;
}

/* ==================== A leaf along a stem ==================== */
const r = (n: number) => Math.round(n * 10) / 10;
const xy = ([x, y]: Point) => `${r(x)} ${r(y)}`;

/** A smooth line through the points (Catmull-Rom, written as cubic curves). */
function through(points: Point[], closed = false) {
  const n = points.length;
  const p = (i: number) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const curves = points.slice(closed ? 0 : 1).map((_, i) => {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const out: Point = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const back: Point = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    return `C${xy(out)} ${xy(back)} ${xy(c)}`;
  });
  return `M${xy(points[0])}${curves.join("")}${closed ? "Z" : ""}`;
}

/**
 * A stem from a point, `turn` degrees from upright, that bends by `bend` degrees over its length. `at(t, s)` is the point at
 * `t` of the way (0 to 1) and `s` beside it, to the right when it stands upright. Everything is drawn along one of these.
 */
function stem(x: number, y: number, turn: number, long: number, bend = 0) {
  const from = (turn * Math.PI) / 180;
  const k = ((bend || 0.1) * Math.PI) / 180;
  const at = (t: number, s = 0): Point => {
    const now = from + k * t;
    return [
      x + (long * (Math.cos(from) - Math.cos(now))) / k + s * Math.cos(now),
      y + (long * (Math.sin(from) - Math.sin(now))) / k + s * Math.sin(now),
    ];
  };
  return {
    at,
    long,
    heading: (t: number) => turn + bend * t,
    line: (to = 1) => through([0, 0.25, 0.5, 0.75, 1].map((i) => at(to * i))),
  };
}
type Stem = ReturnType<typeof stem>;

/** Half an outline as [along, beside] pairs, in parts of the leaf's length, from the stalk to the tip. */
type Half = readonly (readonly [number, number])[];
/** Both halves of a leaf along its midrib. A leaf is never quite even: `lean` makes one half wider. */
function outline(mid: Stem, half: Half, lean = 0) {
  const side = (s: number) => half.map(([t, w]) => mid.at(t, s * w * mid.long * (1 + s * lean)));
  return `${through(side(-1))}${through(side(1).reverse()).replace("M", "L")}Z`;
}
/** Veins in pairs from the midrib, bowed to the tip: where each starts, how far along and how far out it ends. */
const pairs = (mid: Stem, from: readonly (readonly [number, number, number])[]) =>
  from
    .flatMap(([t, on, out]) =>
      [-1, 1].map((s) =>
        through([mid.at(t), mid.at(t + on * 0.32, s * out * 0.55 * mid.long), mid.at(t + on, s * out * mid.long)]),
      ),
    )
    .join("");

/* ==================== The plants ==================== */
/* Boston fern: fronds that arch from one crown, with a row of leaflets on each side. */
function frond(turn: number, long: number, bend: number, count: number): Leaf {
  const rib = stem(50, 95, turn, long, bend);
  let d = "";
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (0.9 * i) / count;
    // Short near the root, longest at a third, then down to nothing at the tip.
    const size = long * 0.19 * Math.min(1, 0.45 + t * 1.8) * (1 - t ** 2.4) + 1;
    for (const s of [-1, 1]) {
      // They stand across the rib and lean to the tip more and more, and the two sides alternate.
      const leaf = stem(...rib.at(t + (s > 0 ? 0.45 / count : 0)), rib.heading(t) + s * (78 - 34 * t ** 2), size, s * -18);
      const w = Math.min(size * 0.2, (long / count) * 0.42);
      d += `M${xy(leaf.at(0))}C${xy(leaf.at(0.05, -w * 1.6))} ${xy(leaf.at(0.7, -w * 1.2))} ${xy(leaf.at(1))}`;
      d += `C${xy(leaf.at(0.7, w * 1.2))} ${xy(leaf.at(0.05, w * 1.6))} ${xy(leaf.at(0))}Z`;
    }
  }
  return { d, rib: rib.line(0.98), thick: 0.72 };
}

/* Basil: broad pointed leaves in pairs, up a square stem. */
const BASIL: Half = [
  [0, 0],
  [0.02, 0.07],
  [0.09, 0.19],
  [0.23, 0.29],
  [0.42, 0.315],
  [0.6, 0.265],
  [0.77, 0.165],
  [0.9, 0.07],
  [1, 0],
];
function basil(x: number, y: number, turn: number, long: number, bend: number): Leaf {
  const mid = stem(x, y, turn, long, bend);
  const veins = pairs(mid, [
    [0.05, 0.15, 0.19],
    [0.16, 0.22, 0.265],
    [0.3, 0.25, 0.255],
    [0.46, 0.23, 0.185],
    [0.62, 0.19, 0.105],
  ]);
  return { d: outline(mid, BASIL, 0.05), rib: mid.line(0.96), veins };
}

/* Monstera: a heart as wide as it is long, cut from the edge nearly to the rib. */
const HEART: Half = [
  [0, 0],
  [-0.09, 0.05],
  [-0.18, 0.17],
  [-0.17, 0.35],
  [-0.05, 0.49],
  [0.13, 0.56],
  [0.32, 0.555],
  [0.5, 0.49],
  [0.67, 0.37],
  [0.82, 0.22],
  [0.94, 0.08],
  [1.04, 0],
];
/** The edge at `u` of the way round one half, 0 at the stalk and 1 at the tip. */
function edge(u: number) {
  const f = Math.max(0, Math.min(1, u)) * (HEART.length - 1);
  const i = Math.min(HEART.length - 2, Math.floor(f));
  const [[a, b], [c, e]] = [HEART[i], HEART[i + 1]];
  return [a + (c - a) * (f - i), b + (e - b) * (f - i)] as const;
}
function monstera(x: number, y: number, turn: number, long: number, bend: number, cuts: readonly number[]): Leaf {
  const mid = stem(x, y, turn, long, bend);
  let veins = "";
  const half = (s: number) => {
    const on = (t: number, w: number) => mid.at(t, s * w * long);
    const points: Point[] = [on(...HEART[0])];
    // The two halves are cut at different places.
    const stops = [0.02, ...cuts.map((u) => u + s * 0.014), 0.985];
    stops.slice(1).forEach((to, i) => {
      const last = i === cuts.length;
      const [a, b] = [stops[i] + 0.026, to - (last ? 0 : 0.026)];
      for (const k of [0.04, 0.35, 0.65, 0.96]) points.push(on(...edge(a + (b - a) * k)));
      if (last) return;
      // The first vein runs back into the lobe beside the stalk, the others out to the middle of their own.
      const [vt, vw] = edge((a + b) / 2);
      const root = Math.max(0.02, vt * 0.82 - 0.09);
      veins += through(
        i
          ? [on(root, 0), on(root + (vt - root) * 0.3, vw * 0.5), on(vt * 0.98, vw * 0.9)]
          : [on(root, 0), on(-0.02, vw * 0.7), on(-0.13, vw * 1.4)],
      );
      // The cut: narrow at the edge and round at its end, along the veins beside it.
      const [et, ew] = edge(to);
      const inner = 0.27 + 0.12 * Math.abs(Math.sin(i * 2.1 + s));
      const start = Math.max(0.03, et * 0.82 - 0.1);
      for (const [k, off] of [
        [0.86, -0.018],
        [0.6, -0.028],
        [inner + 0.08, -0.022],
        [inner, 0],
        [inner + 0.08, 0.022],
        [0.6, 0.028],
        [0.86, 0.018],
      ])
        points.push(on(start + (et - start) * k ** 1.25 + off, ew * k));
    });
    return points;
  };
  return { d: through([...half(-1), mid.at(1.04), ...half(1).reverse()], true), rib: mid.line(), veins };
}

/* Aloe: a rosette of thick swords with small teeth along both edges. */
function aloe(turn: number, long: number, bend: number, wide = 0.11): Leaf[] {
  const mid = stem(50, 97, turn, long, bend);
  const w = (t: number) => long * wide * (0.9 + 0.35 * t) * (1 - t ** 1.5);
  const teeth = Math.round((long * wide * 10) / 15) + 3;
  const side = (s: number) => {
    const points = [mid.at(0, s * w(0))];
    for (let i = 1; i < teeth; i++) {
      const t = (0.92 * i) / teeth;
      const step = 1.2 / long;
      points.push(
        mid.at(t - step, s * w(t - step)),
        mid.at(t + step, s * (w(t) + 1.2 - t * 0.6)),
        mid.at(t + step, s * w(t + step)),
      );
    }
    return points;
  };
  const core = [0, 0.2, 0.4, 0.6, 0.8, 0.92].map((t) => [t, (w(t) / long) * 0.52] as const);
  return [
    { d: `M${[...side(-1), mid.at(1), ...side(1).reverse()].map(xy).join("L")}Z`, thick: 0.58 },
    { d: outline(mid, core), thick: 0.42 },
  ];
}

/* Pothos: a hanging vine with a heart on a bent stalk at every joint, left and right in turn. */
const POTHOS: Half = [
  [0, 0],
  [-0.07, 0.06],
  [-0.12, 0.18],
  [-0.07, 0.32],
  [0.08, 0.405],
  [0.27, 0.41],
  [0.46, 0.345],
  [0.65, 0.23],
  [0.82, 0.11],
  [0.94, 0.03],
  [1.03, 0],
];
function pothos(vine: Stem, t: number, side: 1 | -1, long: number, turn: number, bend: number): Leaf {
  const stalk = stem(...vine.at(t), vine.heading(t) - side * 52, long * 0.34, side * 40);
  const mid = stem(...stalk.at(1), turn, long, bend);
  const veins = pairs(mid, [
    [0.02, 0.06, 0.33],
    [0.1, 0.24, 0.32],
    [0.26, 0.28, 0.24],
    [0.44, 0.28, 0.14],
  ]);
  return { d: outline(mid, POTHOS, side * 0.07), rib: stalk.line() + mid.line(0.97), veins };
}

/* Snake plant: upright blades with a pale edge and bands across. */
const BLADE: Half = [
  [0, 0.045],
  [0.2, 0.072],
  [0.5, 0.085],
  [0.75, 0.07],
  [0.92, 0.032],
  [1, 0],
];
function snake(x: number, turn: number, long: number, bend: number): Leaf[] {
  const mid = stem(x, 97, turn, long, bend);
  const bands = Array.from({ length: Math.round(long / 6) }, (_, i) => {
    const t = 0.06 + (i * 5.4) / long;
    const w = long * 0.055 * Math.min(1, (1 - t) * 3.2);
    return through([mid.at(t, -w), mid.at(t + 0.018, -w / 3), mid.at(t - 0.012, w / 3), mid.at(t + 0.012, w)]);
  });
  const core = BLADE.map(([t, w]) => [t * 0.96, w * 0.68] as const);
  return [
    { d: outline(mid, BLADE), thick: 0.5 },
    { d: outline(mid, core), thick: 0.3, veins: bands.join("") },
  ];
}

/* Pilea: coins on thin stalks. The stalk meets its coin inside the edge, and the veins start there. */
function pilea(x: number, y: number, size: number, bend: number): Leaf {
  const points = Array.from({ length: 10 }, (_, i): Point => {
    const a = (i * Math.PI) / 5;
    return [x + size * Math.sin(a) * 1.03, y - size * Math.cos(a) * 0.97];
  });
  const hub: Point = [x + (50 - x) * 0.06, y + size * 0.2];
  const veins = points
    .filter((_, i) => i !== 5)
    .map(([a, b]) => `M${xy(hub)}L${xy([hub[0] + (a - hub[0]) * 0.8, hub[1] + (b - hub[1]) * 0.8])}`);
  return {
    d: through(points, true),
    rib: `M50 97Q${xy([50 + (x - 50) * bend, (y + 97) / 2])} ${xy(hub)}`,
    veins: veins.join(""),
  };
}

/* Peace lily: dark lances, and over them two white hoods, each round its spike. */
const LANCE: Half = [
  [0, 0.012],
  [0.18, 0.02],
  [0.34, 0.085],
  [0.52, 0.135],
  [0.7, 0.12],
  [0.86, 0.055],
  [0.95, 0.015],
  [1, 0],
];
function lance(turn: number, long: number, bend: number): Leaf {
  const mid = stem(50, 97, turn, long, bend);
  const veins = pairs(mid, [
    [0.34, 0.2, 0.08],
    [0.45, 0.2, 0.09],
    [0.57, 0.18, 0.07],
  ]);
  return { d: outline(mid, LANCE), rib: mid.line(0.97), veins, thick: 0.56 };
}
const HOOD: Half = [
  [0, 0],
  [0, 0.1],
  [0.12, 0.25],
  [0.32, 0.3],
  [0.55, 0.23],
  [0.76, 0.11],
  [0.92, 0.03],
  [1.05, 0],
];
const SPIKE: Half = [
  [0.1, 0],
  [0.12, 0.05],
  [0.35, 0.06],
  [0.56, 0.045],
  [0.6, 0],
];
function hood(turn: number, stalk: number, bend: number, lean: number, long: number): Leaf[] {
  const up = stem(50, 97, turn, stalk, bend);
  const mid = stem(...up.at(1), lean, long, 10);
  return [{ rib: up.line() }, { d: outline(mid, HOOD, 0.12), thick: 0.74 }, { d: outline(mid, SPIKE), thick: 1 }];
}

const VINE = stem(46, -2, 176, 82, 8);
/* Plain oval leaves on one stem, for a plant that is none of these. */
const OVAL: Half = [
  [0, 0],
  [0.06, 0.05],
  [0.18, 0.15],
  [0.36, 0.22],
  [0.54, 0.225],
  [0.72, 0.17],
  [0.88, 0.075],
  [1, 0],
];
const STEM = stem(48, 99, 1, 70, 6);
function plain(t: number, turn: number, long: number, bend: number): Leaf {
  const mid = stem(...STEM.at(t), turn, long, bend);
  const veins = pairs(mid, [
    [0.12, 0.13, 0.13],
    [0.26, 0.14, 0.18],
    [0.41, 0.14, 0.18],
    [0.56, 0.13, 0.14],
    [0.7, 0.12, 0.08],
  ]);
  return { d: outline(mid, OVAL), rib: mid.line(0.97), veins };
}

const PRINTS: Record<Kind | "sprout", Leaf[]> = {
  fern: [
    frond(-62, 45, -62, 15),
    frond(62, 44, 64, 15),
    frond(-43, 51, -62, 17),
    frond(43, 50, 60, 17),
    frond(-28, 62, -46, 18),
    frond(29, 60, 46, 18),
    frond(-11, 86, -26, 22),
    frond(13, 83, 24, 22),
    frond(0, 60, 8, 16),
  ],
  basil: [
    { rib: stem(50, 99, 0, 46).line() },
    basil(50, 82, -68, 48, 14),
    basil(50, 82, 70, 47, -14),
    basil(50, 58, -40, 50, 10),
    basil(50, 58, 36, 52, -10),
  ],
  monstera: [{ rib: stem(47, 76, 184, 24, -14).line() }, monstera(47, 76, 7, 67, 10, [0.34, 0.47, 0.6, 0.72, 0.83])],
  aloe: [
    ...aloe(-72, 50, 26, 0.13),
    ...aloe(72, 50, -26, 0.13),
    ...aloe(-48, 66, 18),
    ...aloe(49, 64, -20),
    ...aloe(-22, 80, 8),
    ...aloe(24, 78, -10),
    ...aloe(1, 90, 4),
    ...aloe(-14, 44, 8, 0.17),
    ...aloe(16, 40, -8, 0.17),
    ...aloe(1, 30, 4, 0.27),
  ],
  pothos: [
    { rib: VINE.line() },
    pothos(VINE, 0.02, 1, 36, 128, 22),
    pothos(VINE, 0.12, -1, 38, 222, -22),
    pothos(VINE, 0.36, 1, 37, 132, 22),
    pothos(VINE, 0.47, -1, 34, 222, -22),
    pothos(VINE, 0.7, 1, 28, 134, 20),
    pothos(VINE, 0.78, -1, 23, 214, -18),
    pothos(VINE, 0.97, 1, 15, 168, 6),
  ],
  snake: [
    ...snake(33, -20, 62, 12),
    ...snake(67, 19, 66, -12),
    ...snake(43, -6, 90, 3),
    ...snake(58, 6, 82, 3),
    ...snake(50, 1, 52, -3),
  ],
  pilea: [
    pilea(52, 17, 14, 0.4),
    pilea(23, 29, 16, 0.7),
    pilea(80, 31, 15, 0.7),
    pilea(13, 59, 12, 0.8),
    pilea(88, 60, 11, 0.8),
    pilea(50, 41, 15, 0.4),
    pilea(33, 60, 14, 0.7),
    pilea(69, 59, 15, 0.7),
    pilea(50, 72, 9, 0.4),
  ],
  lily: [
    lance(-66, 51, -28),
    lance(66, 50, 30),
    lance(-40, 63, -22),
    lance(42, 61, 24),
    lance(-14, 66, -10),
    lance(17, 58, 14),
    ...hood(-7, 58, -6, -14, 36),
    ...hood(12, 50, 12, 28, 30),
  ],
  // Any other plant: plain leaves in turn up one stem.
  other: [
    { rib: STEM.line() },
    ...[-1, 1, -1, 1, -1, 1].map((s, i) => plain(0.1 + i * 0.15, s * (74 - i * 7), 52 - i * 4, s * -16)),
    plain(0.98, 8, 24, -6),
  ],
  // Where there is no plant: two first leaves.
  sprout: [{ rib: stem(50, 97, 0, 48, 6).line() }, basil(52, 50, -56, 42, 22), basil(52, 50, 62, 39, -20)],
};

/** One plant, on whatever ground it is put. */
export const Print = ({ kind }: { kind: Kind | "sprout" }) => (
  <svg className="sprig-print" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
    <g>
      {PRINTS[kind].map(({ d, rib, veins, thick = 0.78 }, i) => (
        <g key={i}>
          {d && <path d={d} fill="currentColor" fillOpacity={thick} stroke="none" />}
          {veins && <path d={veins} strokeOpacity="0.6" strokeWidth="0.5" />}
          {rib && <path d={rib} strokeOpacity="0.85" />}
        </g>
      ))}
    </g>
  </svg>
);

/* ==================== Icons ==================== */
const Icon = ({ children }: { children: ReactNode }) => (
  <svg className="uipack-mobile-icon" viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);
export const DROP = (
  <Icon>
    <path className="sprig-drop" d="M12 3c4 4.6 6 7.9 6 10.8a6 6 0 0 1-12 0C6 10.9 8 7.6 12 3Z" />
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
export const CALENDAR = (
  <Icon>
    <path d="M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4" />
  </Icon>
);
export const LEAF = (
  <Icon>
    <path d="M5 19C5 10 10 5 19.5 4.5 20 14 15 19 8 18M5 20c1-4 4-7.5 8-9.5" />
  </Icon>
);
export const SLIDERS = (
  <Icon>
    <path d="M4 7h9m5 0h2M4 17h2m5 0h9M15.5 4.5v5M8.5 14.5v5" />
  </Icon>
);
