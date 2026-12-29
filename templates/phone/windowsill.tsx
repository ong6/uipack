/* What Sprig draws here: its plants in their pots, and its icons at the end.

   A plant stands on (0, 0), the middle of its pot's foot, and grows up from there, so y is negative. It is made of parts
   that turn where they are joined. One number, `droop`, turns them all: 0 stands and 1 hangs.

   There are two drawings of each. The full one is for the window sill and the plant's own page. The small one is a few
   large shapes, for a row or a choice, where a page has many: every shape makes the next tap a little slower. */
import type { CSSProperties, ReactNode } from "react";
import type { Kind } from "./sprig";

interface PartProps {
  x?: number;
  y?: number;
  at?: number;
  fall?: number;
  size?: number;
  children: ReactNode;
}
/**
 * A stem or a leaf that is joined at (x, y), leans `at` degrees and turns `fall` degrees more as the plant droops. Below
 * zero it leans to the left, as the mirror image of the same part on the right. --bend is the droop, see phone-sill.css.
 */
const Part = ({ x = 0, y = 0, at = 0, fall = 0, size = 1, children }: PartProps) => (
  <g
    className="sprig-part"
    style={{
      transform: `translate(${x}px, ${y}px) scale(${at < 0 ? -size : size}, ${size}) rotate(calc(${Math.abs(at)}deg + ${fall}deg * var(--bend)))`,
    }}
  >
    {children}
  </g>
);
const Stem = ({ d }: { d: string }) => <path className="sprig-stem" d={d} />;
/** A leaf from its right half. The left half is the same, and in the light. */
const Leaf = ({ half }: { half: string }) => (
  <>
    <path className="sprig-dim" d={half} />
    <path className="sprig-lit" d={half} transform="scale(-1 1)" />
  </>
);

/* ---------- Fern: fronds in pieces, each with its leaflets as one shape ---------- */
/** The right side of a piece, or the left with -1: its stem and `n` leaflets, `step` apart, each smaller than the last. */
function leaflets(n: number, step: number, long: number, side = 1) {
  let d = `M0 0H${1.1 * side}V${-step * n}H0Z`;
  for (let i = 0, y = 0, size = 1; i < n; i++, y -= step * size, size *= LESS) {
    const at = (x: number, up: number) => `${(x * side * long * size).toFixed(1)} ${(y - up * long * size).toFixed(1)}`;
    d += `M${at(0, 0.06)}C${at(0.24, 0.4)} ${at(0.65, 0.56)} ${at(1, 0.48)}C${at(0.86, 0.14)} ${at(0.4, -0.04)} ${at(0, 0.06)}Z`;
  }
  return d;
}
const LESS = 0.95;
const FERN = leaflets(5, 5.8, 17);
function Frond({ n = 3, bend, fall }: { n?: number; bend: number; fall: number }): ReactNode {
  return (
    <>
      <Leaf half={FERN} />
      <Part y={-26} at={bend} fall={fall} size={0.78}>
        {n > 1 ? (
          <Frond n={n - 1} bend={bend} fall={fall} />
        ) : (
          <path className="sprig-lit" d="M0 1C-4.5 -5 -3.5 -13 0 -19C3.5 -13 4.5 -5 0 1Z" />
        )}
      </Part>
    </>
  );
}
/** A small one: two pieces of one tone. */
const FERN_SMALL = leaflets(4, 6.6, 18) + leaflets(4, 6.6, 18, -1);
const SmallFrond = ({ at, bend, fall, tone }: { at: number; bend: number; fall: number; tone: string }) => (
  <Part y={-27} at={at} fall={fall}>
    <path className={tone} d={FERN_SMALL} />
    <Part y={-24} at={bend} fall={36} size={0.74}>
      <path className={tone} d={`${FERN_SMALL}M0 -20C-5 -26 -4 -34 0 -40C4 -34 5 -26 0 -20Z`} />
    </Part>
  </Part>
);

/* ---------- Basil: stems with two leaves at each joint ---------- */
const OVAL = "M0 0C8 1 14.5 -6 14.5 -16C14.5 -26 7 -34 0 -40C-7 -34 -14.5 -26 -14.5 -16C-14.5 -6 -8 1 0 0Z";
const OVAL_HALF = "M0 0C8 1 14.5 -6 14.5 -16C14.5 -26 7 -34 0 -40Z";
const VEINS = "M0 0V-32M0 -8L8 -14M0 -17L6.5 -22M0 -8L-8 -14M0 -17L-6.5 -22";
/** A stem with two leaves at its end, and on it a smaller one, or a leaf. */
function Joint({
  n,
  at,
  fall,
  x,
  y,
  size,
}: {
  n: number;
  at?: number;
  fall: number;
  x?: number;
  y: number;
  size?: number;
}): ReactNode {
  const oval = (
    <>
      <path className="sprig-lit sprig-edge" d={OVAL} />
      <Stem d={VEINS} />
    </>
  );
  return (
    <Part x={x} y={y} at={at} fall={fall} size={size}>
      <Stem d="M0 0V-21" />
      {n > 1 ? (
        <Joint n={n - 1} y={-20} fall={fall} size={0.86} />
      ) : (
        <Part y={-20} at={3} fall={44} size={0.72}>
          {oval}
        </Part>
      )}
      {[-64, 64].map((turn) => (
        <Part key={turn} y={-20} at={turn} fall={84} size={0.84}>
          {oval}
        </Part>
      ))}
    </Part>
  );
}

/* ---------- Monstera: a long stem that leans out, and a cut leaf that hangs from its end ---------- */
const SPLIT =
  "M0 0C4 8 14 12 21 7C27 3 31 -3 32 -9C24 -9 15 -6 10 -3C16 -9 25 -13 33 -14C34 -19 33 -22 31 -27C23 -24 14 -19 9 -14C14 -21 22 -28 29 -32C27 -37 25 -40 22 -43C17 -38 11 -31 8 -25C10 -34 14 -41 18 -46C12 -53 6 -57 0 -62Z";
/** The same with fewer cuts, which close up when it is small. */
const SPLIT_SMALL = "M0 0C5 9 17 12 24 6C30 1 33 -6 33 -12L11 -8L33 -21C33 -28 31 -35 27 -40L9 -20L21 -46C15 -53 7 -58 0 -62Z";
interface StalkProps {
  y?: number;
  stem: number;
  at: number;
  turn: number;
  fall: number;
  size: number;
  half: string;
}
const Stalk = ({ y = -40, stem, at, turn, fall, size, half }: StalkProps) => (
  <Part y={y} at={at} fall={18}>
    <Stem d={`M0 0Q-5 ${-stem / 2} 0 ${-stem}`} />
    <Part y={-stem} at={turn} fall={fall} size={size}>
      <Leaf half={half} />
    </Part>
  </Part>
);

/* ---------- Pothos: hearts, and vines of them that hang over the pot ---------- */
const HEART = "M0 0C2 7 12 7 15 -1C17 -11 9 -20 0 -30Z";
const Heart = ({
  y = -36,
  stem,
  at,
  turn,
  size = 0.9,
}: {
  y?: number;
  stem: number;
  at: number;
  turn: number;
  size?: number;
}) => (
  <Part y={y} at={at} fall={34}>
    <Stem d={`M0 0V${-stem}`} />
    <Part y={-stem} at={turn} fall={140 - Math.abs(at) - turn} size={size}>
      <Leaf half={HEART} />
    </Part>
  </Part>
);
interface VineProps {
  x?: number;
  y?: number;
  /** Each piece turns on from the last one, [by so much, and so much more when late], and has a leaf. */
  pieces: [number, number][];
  half?: string;
  size?: number;
  /** How far a leaf turns when late. On a vine that hangs already it turns back, to hang too. */
  sink?: number;
}
function Vine({
  x = 0,
  y = -14.5,
  pieces: [[turn, fall], ...rest],
  half = HEART,
  size = 0.62,
  sink = -30,
}: VineProps): ReactNode {
  return (
    <Part x={x} y={y} at={turn} fall={fall}>
      <Stem d="M0 0V-15" />
      {rest.length > 0 && <Vine pieces={rest} half={half} size={size} sink={sink} />}
      <Part y={-13} at={rest.length ? (rest.length % 2 ? -58 : 58) : 0} fall={sink} size={size}>
        <Leaf half={half} />
      </Part>
    </Part>
  );
}

/* ---------- Aloe: thick leaves that bend up to a point, with teeth ---------- */
const SPIKE = (
  <>
    <path
      className="sprig-dim"
      d="M0 5C7 5 10 3 10 0C15 -26 9 -54 -7 -82C0 -54 2 -26 0 0ZM10 -9L14 -14L10 -14ZM11 -20L14 -25L10 -25ZM10 -32L13 -37L9 -36ZM8 -43L10 -49L6 -48ZM4 -55L6 -61L2.5 -59Z"
    />
    <path
      className="sprig-lit"
      d="M0 5C-7 5 -10 3 -10 0C-12 -26 -11 -54 -7 -82C0 -54 2 -26 0 0ZM-9.5 -9L-13.5 -14L-9.5 -14ZM-10 -20L-13.5 -25L-10 -25ZM-10 -32L-13.5 -37L-10 -36ZM-9.5 -43L-13 -48L-9 -48ZM-9 -55L-12 -60L-8.5 -60Z"
    />
  </>
);

/* ---------- Snake plant: banded swords in two pieces. Their round ends hide the joint ---------- */
const Blade = ({ fall }: { fall: number }) => (
  <>
    <Leaf half="M0 0H6C8 -18 10 -36 9.5 -54A9.5 9.5 0 0 1 0 -63.5Z" />
    <path className="sprig-band" d="M-7 -16L0 -20L7 -15V-19L0 -24L-7 -20ZM-8.5 -34L0 -38L8.5 -33V-37L0 -42L-8.5 -38Z" />
    <Part y={-54} fall={fall}>
      <Leaf half="M0 9.5A9.5 9.5 0 0 0 9.5 0C9.5 -18 6 -36 0 -56Z" />
      <path className="sprig-band" d="M-9.5 2L0 -2L9.5 3V-1L0 -6L-9.5 -2ZM-8.5 -16L0 -20L8.5 -15V-19L0 -24L-8.5 -20Z" />
    </Part>
  </>
);

/* ---------- Pilea: coins on thin stalks, with a pale dot where the stalk is ---------- */
interface CoinProps {
  y?: number;
  stem: number;
  at: number;
  size: number;
}
/** The coin faces us, and a stalk that sinks takes it along and tips it over. */
const Coin = ({ y = -36, stem, at, size }: CoinProps) => (
  <Part y={y} at={at} fall={62 - Math.abs(at) / 3}>
    <Stem d={`M0 0Q-6 ${-stem / 2} 0 ${-stem}`} />
    <Part y={-stem} at={0} fall={40} size={size}>
      <circle className="sprig-lit sprig-edge" cy="-6" r="15" />
      <path className="sprig-dim" d="M6 -19.7A15 15 0 0 1 -6 7.7A18 18 0 0 0 6 -19.7Z" />
      <circle className="sprig-dot" cy="-3" r="2.6" />
    </Part>
  </Part>
);

/* ---------- Peace lily: lances on stalks, and white hoods over them ---------- */
const LANCE = "M0 0C8 -8 11.5 -20 9.5 -33C8 -43 4 -51 0 -57Z";
const Bloom = ({ y = -40, stem, at, size, fall }: { y?: number; stem: number; at: number; size: number; fall: number }) => (
  <Part y={y} at={at} fall={fall}>
    <Stem d={`M0 0Q-4 ${-stem / 2} 0 ${-stem}`} />
    <Part y={-stem} at={10} fall={66} size={size}>
      <path className="sprig-hood" d="M0 2C-11 -1 -14 -13 -11 -23C-8 -32 -2 -36 1 -44C5 -36 13 -30 13 -18C13 -7 8 0 0 2Z" />
      <path className="sprig-hood-shade" d="M0 2C8 0 13 -7 13 -18C13 -30 5 -36 1 -44C5 -28 8 -12 0 2Z" />
      <path className="sprig-spike" d="M0 -5V-22" />
    </Part>
  </Part>
);

/* ==================== The plants ==================== */
/** The outline of each pot, and the part of it that lies in the shade. */
const POTS = {
  rim: ["M-22 -44H22V-33H19.5L16 0H-16L-19.5 -33H-22Z", "M-8 -44H-22V-33H-19.5L-16 0H-6Z"],
  tub: ["M-23 -44H23V-5Q23 0 18 0H-18Q-23 0 -23 -5Z", "M-9 -44H-23V-5Q-23 0 -18 0H-9Z"],
  bowl: [
    "M-28 -36H28C28 -14 20 0 12 0H-12C-20 0 -28 -14 -28 -36Z",
    "M-12 -36H-28C-28 -14 -20 0 -12 0H-4C-10 -8 -12 -20 -12 -36Z",
  ],
  cup: ["M-21 -40H21C24 -20 22 0 12 0H-12C-22 0 -24 -20 -21 -40Z", "M-9 -40H-21C-24 -20 -22 0 -12 0H-4C-10 -8 -11 -24 -9 -40Z"],
} as const;

interface Drawing {
  pot: keyof typeof POTS;
  glaze: "cream" | "plum" | "mustard";
  /** How wide and how high it stands. */
  wide: number;
  high: number;
  /** What grows behind the pot's rim, and what hangs over it. */
  back?: ReactNode;
  front?: ReactNode;
  /** The few shapes of the small one. */
  small?: ReactNode;
}
/** An empty one, with the wall over it. */
const POT: Drawing = { pot: "rim", glaze: "cream", wide: 60, high: 110 };
const DRAW: Record<Kind, Drawing> = {
  fern: {
    pot: "bowl",
    glaze: "plum",
    wide: 144,
    high: 118,
    back: (
      <>
        <Part y={-30} at={-9} fall={26} size={1.24}>
          <Frond bend={9} fall={26} />
        </Part>
        <Part y={-30} at={14} fall={22} size={1.2}>
          <Frond bend={11} fall={24} />
        </Part>
        <Part y={-30} at={-34} fall={22} size={1.18}>
          <Frond bend={17} fall={18} />
        </Part>
        <Part y={-30} at={39} fall={20} size={1.14}>
          <Frond bend={18} fall={16} />
        </Part>
      </>
    ),
    front: (
      <>
        <Part y={-31} x={-9} at={-54} fall={24} size={1.06}>
          <Frond bend={28} fall={8} />
        </Part>
        <Part y={-31} x={9} at={58} fall={22} size={1.04}>
          <Frond bend={28} fall={8} />
        </Part>
        <Part y={-31} x={-4} at={-20} fall={38}>
          <Frond bend={24} fall={18} />
        </Part>
        <Part y={-31} x={5} at={18} fall={40}>
          <Frond bend={26} fall={16} />
        </Part>
      </>
    ),
    small: (
      <>
        <SmallFrond tone="sprig-dim" at={-14} bend={12} fall={46} />
        <SmallFrond tone="sprig-dim" at={14} bend={12} fall={46} />
        <SmallFrond tone="sprig-lit" at={-46} bend={24} fall={34} />
        <SmallFrond tone="sprig-lit" at={46} bend={24} fall={34} />
        <SmallFrond tone="sprig-dim" at={-78} bend={36} fall={22} />
        <SmallFrond tone="sprig-dim" at={78} bend={36} fall={22} />
      </>
    ),
  },
  basil: {
    pot: "rim",
    glaze: "cream",
    wide: 120,
    high: 112,
    back: (
      <>
        <Joint n={2} y={-40} x={-3} at={-10} fall={18} size={1.12} />
        <Joint n={2} y={-40} x={5} at={18} fall={20} size={1.08} />
        <Joint n={1} y={-38} x={-7} at={-42} fall={26} size={1.1} />
        <Joint n={1} y={-38} x={8} at={46} fall={26} size={1.1} />
      </>
    ),
    front: (
      <>
        <Joint n={1} y={-41} x={2} at={2} fall={30} size={1.1} />
        <Joint n={1} y={-41} x={-8} at={-36} fall={40} size={0.9} />
        <Joint n={1} y={-41} x={10} at={38} fall={40} size={0.9} />
      </>
    ),
    small: (
      <>
        <Stem d="M0 -26V-52" />
        {[
          [-84, -34, 1.02],
          [84, -34, 1.02],
          [-34, -42, 1],
          [34, -42, 1],
          [-76, -52, 0.74],
          [76, -52, 0.74],
          [0, -48, 0.86],
        ].map(([at, y, size]) => (
          <Part key={at} y={y} at={at} fall={at ? 56 : 20} size={size}>
            <path className="sprig-lit sprig-edge" d={OVAL} />
            <Stem d="M0 -2V-28" />
          </Part>
        ))}
      </>
    ),
  },
  monstera: {
    pot: "tub",
    glaze: "mustard",
    wide: 160,
    high: 170,
    back: (
      <>
        <Stalk stem={66} at={14} turn={20} fall={96} size={0.9} half={SPLIT} />
        <Stalk stem={56} at={-27} turn={30} fall={76} size={0.84} half={SPLIT} />
      </>
    ),
    front: (
      <>
        <Stalk stem={66} at={-6} turn={1} fall={96} size={0.98} half={SPLIT} />
        <Stalk stem={42} at={46} turn={26} fall={80} size={0.9} half={SPLIT} />
        <Stalk stem={26} at={-38} turn={34} fall={70} size={0.76} half={SPLIT} />
      </>
    ),
    small: (
      <>
        <Stalk y={-26} stem={15} at={-48} turn={12} fall={84} size={0.72} half={SPLIT_SMALL} />
        <Stalk y={-26} stem={15} at={48} turn={12} fall={84} size={0.72} half={SPLIT_SMALL} />
        <Stalk y={-26} stem={14} at={3} turn={0} fall={104} size={0.84} half={SPLIT_SMALL} />
      </>
    ),
  },
  aloe: {
    pot: "rim",
    glaze: "cream",
    wide: 136,
    high: 126,
    back: [-44, -14, 18, 48].map((at) => (
      <Part key={at} y={-38} at={at} fall={14 + Math.abs(at) / 2} size={1.06}>
        {SPIKE}
      </Part>
    )),
    front: [-72, 74, -34, 36, -3].map((at) => (
      <Part key={at} y={-42} x={-at / 24} at={at} fall={12 + Math.abs(at) / 2} size={0.84}>
        {SPIKE}
      </Part>
    )),
    small: [-34, 34, -66, 66, -2].map((at) => (
      <Part key={at} y={-27} at={at} fall={20 + Math.abs(at) / 2} size={0.74}>
        {SPIKE}
      </Part>
    )),
  },
  pothos: {
    pot: "cup",
    glaze: "plum",
    wide: 132,
    high: 98,
    back: (
      <>
        <Heart stem={36} at={-6} turn={34} />
        <Heart stem={30} at={20} turn={40} />
        <Heart stem={26} at={-46} turn={30} />
        <Heart stem={20} at={52} turn={26} />
      </>
    ),
    front: (
      <>
        <Part x={-12} y={-36} at={-1}>
          <Vine
            y={0}
            pieces={[
              [59, 20],
              [50, 14],
              [40, -6],
              [20, -10],
              [6, -6],
            ]}
          />
        </Part>
        <Vine
          x={12}
          y={-36}
          pieces={[
            [50, 20],
            [50, 14],
            [44, -4],
            [26, -14],
            [6, -10],
            [2, 0],
          ]}
        />
        <Heart stem={20} at={16} turn={52} />
        <Heart stem={16} at={-24} turn={58} />
        <Heart stem={5} at={4} turn={120} size={0.7} />
      </>
    ),
    small: (
      <>
        <Heart y={-27} stem={20} at={-30} turn={4} size={1.05} />
        <Heart y={-27} stem={20} at={34} turn={4} size={1.05} />
        {[-1, 1].map((side) => (
          <Part key={side} x={side * 8} y={-28} at={side}>
            <Vine
              y={0}
              size={0.7}
              pieces={[
                [62, 16],
                [64, 10],
                [40, -6],
              ]}
            />
          </Part>
        ))}
        <Heart y={-27} stem={20} at={2} turn={4} size={1.15} />
      </>
    ),
  },
  snake: {
    pot: "tub",
    glaze: "mustard",
    wide: 100,
    high: 152,
    back: (
      <>
        <Part y={-40} x={-3} at={-8} fall={24}>
          <Blade fall={24} />
        </Part>
        <Part y={-40} x={6} at={13} fall={22} size={0.86}>
          <Blade fall={24} />
        </Part>
      </>
    ),
    front: (
      <>
        <Part y={-40} x={-8} at={-18} fall={24} size={0.76}>
          <Blade fall={24} />
        </Part>
        <Part y={-40} x={9} at={22} fall={28} size={0.62}>
          <Blade fall={24} />
        </Part>
        <Part y={-40} x={1} at={-3} fall={22} size={0.84}>
          <Blade fall={26} />
        </Part>
      </>
    ),
    small: (
      <>
        {[-22, 24, 1].map((at) => (
          <Part key={at} x={at / 4} y={-26} at={at} fall={30} size={0.5 + (at === 1 ? 0.1 : 0)}>
            <Blade fall={34} />
          </Part>
        ))}
      </>
    ),
  },
  pilea: {
    pot: "cup",
    glaze: "plum",
    wide: 124,
    high: 122,
    back: (
      <>
        <Coin stem={56} at={-16} size={0.86} />
        <Coin stem={54} at={22} size={0.9} />
        <Coin stem={48} at={-46} size={0.86} />
        <Coin stem={46} at={52} size={0.84} />
        <Coin stem={36} at={0} size={0.8} />
      </>
    ),
    front: (
      <>
        <Coin stem={38} at={-70} size={0.9} />
        <Coin stem={38} at={74} size={0.88} />
        <Coin stem={32} at={-32} size={1} />
        <Coin stem={30} at={36} size={1} />
        <Coin stem={14} at={-8} size={0.94} />
      </>
    ),
    small: (
      <>
        <Coin y={-26} stem={32} at={-30} size={0.86} />
        <Coin y={-26} stem={32} at={30} size={0.86} />
        <Coin y={-26} stem={26} at={-74} size={0.8} />
        <Coin y={-26} stem={26} at={74} size={0.8} />
        <Coin y={-26} stem={13} at={2} size={1.06} />
      </>
    ),
  },
  other: {
    pot: "rim",
    glaze: "mustard",
    wide: 116,
    high: 160,
    front: (
      <>
        <Vine
          y={-40}
          half={OVAL_HALF}
          size={0.98}
          sink={66}
          pieces={[
            [1, 6],
            [2, 6],
            [2, 8],
            [1, 10],
            [1, 14],
          ]}
        />
      </>
    ),
    small: (
      <>
        <Stem d="M0 -26V-60" />
        {[
          [-64, -34],
          [64, -40],
          [-52, -50],
          [50, -56],
          [2, -58],
        ].map(([at, y]) => (
          <Part key={at} y={y} at={at} fall={at === 2 ? 30 : 66} size={0.8}>
            <Leaf half={OVAL_HALF} />
          </Part>
        ))}
      </>
    ),
  },
  lily: {
    pot: "bowl",
    glaze: "cream",
    wide: 136,
    high: 150,
    back: (
      <>
        <Bloom stem={64} at={-10} size={0.84} fall={24} />
        <Bloom stem={58} at={19} size={0.94} fall={26} />
        <Stalk stem={26} at={-24} turn={2} fall={62} size={1.02} half={LANCE} />
        <Stalk stem={26} at={31} turn={4} fall={60} size={1.04} half={LANCE} />
        <Stalk stem={20} at={-58} turn={12} fall={54} size={1.02} half={LANCE} />
        <Stalk stem={20} at={64} turn={12} fall={50} size={1} half={LANCE} />
        <Stalk stem={20} at={3} turn={2} fall={70} size={1} half={LANCE} />
      </>
    ),
    front: (
      <>
        <Stalk y={-34} stem={10} at={-44} turn={16} fall={60} size={1.04} half={LANCE} />
        <Stalk y={-34} stem={10} at={48} turn={16} fall={58} size={1.04} half={LANCE} />
        <Stalk y={-34} stem={6} at={-12} turn={4} fall={96} size={0.86} half={LANCE} />
        <Stalk y={-34} stem={6} at={18} turn={6} fall={92} size={0.86} half={LANCE} />
      </>
    ),
    small: (
      <>
        <Bloom y={-26} stem={24} at={-3} size={0.86} fall={34} />
        {[-36, 40, -72, 74].map((at) => (
          <Part key={at} y={-24} at={at} fall={118 - Math.abs(at) / 1.6} size={0.9}>
            <Leaf half={LANCE} />
          </Part>
        ))}
      </>
    ),
  },
};
/** Room under the foot of the pots, for the sill and what hangs over it. phone-sill.css knows it too. */
const BELOW = 45;
/** How high it stands, pot and all. */
export const high = (kind: Kind | "pot") => (kind === "pot" ? POT : DRAW[kind]).high;

export interface PlantPictureProps {
  kind: Kind | "pot";
  /** 0 stands, 1 hangs. */
  droop?: number;
  /** Watered today: it stands in a saucer of water. */
  wet?: boolean;
  small?: boolean;
  /** How high the tallest plant on the same sill is, so that all have one scale. Alone, a plant fills its picture. */
  top?: number;
  /** See `usePages`: the address of the page this picture opens. */
  "data-carry"?: string;
}
export function PlantPicture({ kind, droop = 0, wet, small, top, ...rest }: PlantPictureProps) {
  const { pot, glaze, wide, high, back, front, small: few } = kind === "pot" ? POT : DRAW[kind];
  const pots = (
    <g className={`sprig-${glaze}`} transform={small && kind !== "pot" ? "scale(.76 .68)" : undefined}>
      <path className="sprig-saucer" d="M-31 -5H31Q29 4 19 4H-19Q-29 4 -31 -5Z" />
      <path d={POTS[pot][0]} />
      <path className="sprig-shade" d={POTS[pot][1]} />
    </g>
  );
  return (
    <svg
      {...rest}
      className={`sprig-plant sprig-${kind}`}
      data-small={small || undefined}
      data-wet={wet || undefined}
      // Nothing is cut at the edges (see the css), so on the sill the height alone gives the scale.
      viewBox={small ? "-48 -91 96 96" : `0 ${-(top ?? high)} 1 ${(top ?? high) + BELOW}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      style={{ "--droop": droop, "--wide": wide } as CSSProperties}
    >
      {small ? (
        <>
          {pots}
          {few}
        </>
      ) : (
        <>
          <g className="sprig-back">{back}</g>
          <ellipse className="sprig-shade" cx="-10" cy="0.5" rx="34" ry="3.5" />
          {pots}
          {front}
        </>
      )}
    </svg>
  );
}

/** The light that falls through the window: four panes. */
export const PANES = (
  <svg className="sprig-light" viewBox="0 0 150 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M66 0H102L81 64H45ZM111 0H147L126 64H90ZM42 73H78L57 140H21ZM87 73H123L102 140H66Z" />
  </svg>
);

/* ==================== Icons ==================== */
const icon = (d: string) => (
  <svg className="uipack-mobile-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const DROP = icon("M12 3c4 4.6 6 7.9 6 10.9a6 6 0 0 1-12 0C6 10.9 8 7.6 12 3Z");
export const TODAY = icon("M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4");
export const LEAF = icon("M5 19C5 10 10 5 19.5 4.5 20 14 15 19 8 18M5 20c1-4 4-7.5 8-9.5");
export const SLIDERS = icon("M4 7h9m5 0h2M4 17h2m5 0h9M15.5 4.5v5M8.5 14.5v5");
export const PENCIL = icon("M4.5 19.5 5.5 15 16 4.5 19.5 8 9 18.5ZM13.5 7 17 10.5");
export const PLUS = icon("M12 5v14M5 12h14");
