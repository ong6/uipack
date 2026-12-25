import { useId, type CSSProperties } from "react";
import { labelVoice } from "./label-voice";
import { useFontFloor } from "./scale";

/** A layer's colour job: one of the four flow hues, the figure's one accent, or plain ink. */
export type ExplodedTone = "plain" | "request" | "response" | "change" | "error" | "accent";
/** A fill that tells layers apart without another colour. */
export type ExplodedTexture = "none" | "dots" | "hatch" | "grid";

export interface ExplodedLayer {
  /** Two or three words, set in mono on the leader, in the style's label case. */
  label: string;
  /** What the layer does or costs, in muted text under the label. */
  sub?: string;
  /** Default "plain". At most one layer per figure takes "accent". */
  tone?: ExplodedTone;
  /** Default "none". */
  texture?: ExplodedTexture;
}

/** Neighbouring layers that belong together, bracketed on the side away from the labels. */
export interface ExplodedGroup {
  label: string;
  /** Muted lines under the label. */
  sub?: string[];
  /** First and last layer it spans, top layer 0. */
  from: number;
  to: number;
}

export interface ExplodedProps {
  /** Centre of the top layer's top face. */
  x: number;
  y: number;
  /** Plate width (along the right-going axis) and depth (along the left-going axis), in units. */
  w: number;
  d: number;
  /** Vertical distance between layers, pulled apart. */
  gap: number;
  /** Plate thickness. Default 12. */
  thickness?: number;
  /** Top layer first. */
  layers: ExplodedLayer[];
  /** Where the leaders go. Default "alternate": first right, then left. */
  labelSide?: "alternate" | "right" | "left";
  /** Brackets naming runs of layers. With groups, labels go to one side: `labelSide`, else the right. */
  groups?: ExplodedGroup[];
  /** Leader length from the plate's corner to its label. Default 96. */
  leader?: number;
  /** Label size in units, before the figure's text floor. Default 12. */
  size?: number;
}

type Pt = { x: number; y: number };

const COS = Math.cos(Math.PI / 6);

export interface ExplodedPlate {
  /** Centre of the top face. */
  c: Pt;
  /** Top face corners: back, right, front, left. */
  top: [Pt, Pt, Pt, Pt];
  side: "right" | "left";
  /** Where the leader leaves the plate and where its label starts. */
  from: Pt;
  to: Pt;
}

/**
 * Isometric geometry of an exploded stack: each plate's top face, the corner its leader leaves
 * from and where its label sits. Pure, so a narrow drawing or a test can read it.
 */
export function explodedGeometry({
  x,
  y,
  w,
  d,
  gap,
  layers,
  labelSide = "alternate",
  leader = 96,
}: Pick<ExplodedProps, "x" | "y" | "w" | "d" | "gap" | "layers" | "labelSide" | "leader">): ExplodedPlate[] {
  const ex = { x: COS * (w / 2), y: 0.5 * (w / 2) };
  const ey = { x: -COS * (d / 2), y: 0.5 * (d / 2) };
  return layers.map((_, i) => {
    const c = { x, y: y + i * gap };
    const back = { x: c.x - ex.x - ey.x, y: c.y - ex.y - ey.y };
    const right = { x: c.x + ex.x - ey.x, y: c.y + ex.y - ey.y };
    const front = { x: c.x + ex.x + ey.x, y: c.y + ex.y + ey.y };
    const left = { x: c.x - ex.x + ey.x, y: c.y - ex.y + ey.y };
    const side = labelSide === "alternate" ? (i % 2 === 0 ? "right" : "left") : labelSide;
    const from = side === "right" ? right : left;
    const to = { x: from.x + (side === "right" ? leader : -leader), y: from.y };
    return { c, top: [back, right, front, left], side, from, to };
  });
}

const TONE_VAR: Record<ExplodedTone, string> = {
  plain: "var(--uipack-fg)",
  request: "var(--uipack-token-request)",
  response: "var(--uipack-token-response)",
  change: "var(--uipack-token-change)",
  error: "var(--uipack-token-error)",
  accent: "var(--uipack-accent)",
};

/**
 * A plate's three faces, light from above: the top, then the right and left sides, each a step
 * further from the surface. A toned layer washes its hue into the surface. A plain one has no hue to give, and a wash
 * of ink alone goes grey, so it steps down the surface roles instead, which hold the theme's warmth
 * or coolness, with a little ink for depth.
 */
function faces(tone: ExplodedTone) {
  if (tone === "plain") {
    const side = (ink: number) => `color-mix(in oklab, var(--uipack-fg) ${ink}%, var(--uipack-surface-raised))`;
    return { top: "var(--uipack-surface)", right: side(6), left: side(16) };
  }
  const wash = (hue: number) => `color-mix(in srgb, ${TONE_VAR[tone]} ${hue}%, var(--uipack-surface))`;
  return { top: wash(tone === "accent" ? 18 : 10), right: wash(22), left: wash(34) };
}

const pts = (p: Pt[]) => p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");

/**
 * An exploded stack: the layers of one thing (a skill, a request, a context window) pulled apart
 * along a vertical axis, each named on a leader. The abstract counterpart of an exploded
 * hardware drawing: what the thing is made of, top to bottom, and which part matters. Tones and
 * textures come from the figure's theme; the accent layer is the one the figure is about.
 */
export function Exploded({
  x,
  y,
  w,
  d,
  gap,
  thickness = 12,
  layers,
  labelSide: side0 = "alternate",
  groups = [],
  leader = 96,
  size: size0 = 12,
}: ExplodedProps) {
  const raw = useId().replace(/:/g, "");
  const id = `uipack-ex-${raw}`;
  const size = useFontFloor(size0);
  const subSize = useFontFloor(size0 - 1);
  const groupSize = useFontFloor(size0 + 4);
  const labelSide = groups.length && side0 === "alternate" ? "right" : side0;
  const plates = explodedGeometry({ x, y, w, d, gap, layers, labelSide, leader });
  const last = plates[plates.length - 1];
  // Dashed guides run down the three visible corners, behind the plates.
  const guides = plates.length > 1 ? ([1, 2, 3] as const) : [];
  return (
    <g className="uipack-exploded" data-uipack="exploded">
      <defs>
        {(["dots", "hatch", "grid"] as const).map((t) => (
          <pattern
            key={t}
            id={`${id}-${t}`}
            width={t === "grid" ? 8 : 6}
            height={t === "grid" ? 8 : 6}
            patternUnits="userSpaceOnUse"
          >
            {t === "dots" ? <circle cx={3} cy={3} r={1} fill="currentColor" /> : null}
            {t === "hatch" ? <path d="M-1,7 L7,-1 M-1,1 L1,-1 M5,7 L7,5" stroke="currentColor" strokeWidth={1} /> : null}
            {t === "grid" ? <path d="M8,0 L0,0 L0,8" fill="none" stroke="currentColor" strokeWidth={0.75} /> : null}
          </pattern>
        ))}
      </defs>
      {guides.map((k) => (
        <line
          key={k}
          className="uipack-exploded__guide"
          x1={plates[0].top[k].x}
          y1={plates[0].top[k].y + thickness}
          x2={last.top[k].x}
          y2={last.top[k].y}
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeDasharray="3 4"
        />
      ))}
      {/* Bottom layer first, so each plate covers the guides and the plate below it. */}
      {plates
        .map((p, i) => ({ p, i, layer: layers[i] }))
        .reverse()
        .map(({ p, i, layer }) => {
          const tone = layer.tone ?? "plain";
          const ink = TONE_VAR[tone];
          const accent = tone === "accent";
          const face = faces(tone);
          const [back, right, front, left] = p.top;
          const down = (q: Pt) => ({ x: q.x, y: q.y + thickness });
          const style = {
            "--i": i,
            "--collapse": `${-(i * (gap - thickness))}px`,
            color: ink,
          } as CSSProperties;
          const anchorEnd = p.side === "right" ? "start" : "end";
          const tx = p.to.x + (p.side === "right" ? 8 : -8);
          return (
            <g key={i} className="uipack-exploded__layer" data-tone={tone} style={style}>
              <polygon
                points={pts([left, front, down(front), down(left)])}
                fill={face.left}
                stroke={ink}
                strokeWidth={1}
                strokeLinejoin="round"
              />
              <polygon
                points={pts([front, right, down(right), down(front)])}
                fill={face.right}
                stroke={ink}
                strokeWidth={1}
                strokeLinejoin="round"
              />
              <polygon
                points={pts([back, right, front, left])}
                fill={face.top}
                stroke={ink}
                strokeWidth={accent ? 2 : 1.25}
                strokeLinejoin="round"
              />
              {layer.texture && layer.texture !== "none" ? (
                <polygon points={pts([back, right, front, left])} fill={`url(#${id}-${layer.texture})`} opacity={0.5} />
              ) : null}
              <g className="uipack-exploded__callout">
                <circle cx={p.from.x} cy={p.from.y} r={3} fill={ink} />
                <line
                  className="uipack-exploded__leader"
                  x1={p.from.x}
                  y1={p.from.y}
                  x2={p.to.x}
                  y2={p.to.y}
                  stroke="var(--uipack-fg)"
                  strokeOpacity={0.55}
                  pathLength={1}
                />
                <text
                  x={tx}
                  y={p.to.y + size * 0.35}
                  textAnchor={anchorEnd}
                  fontSize={size}
                  fill={accent ? "var(--uipack-accent-ink)" : "var(--uipack-fg)"}
                  {...labelVoice}
                >
                  {layer.label}
                </text>
                {layer.sub ? (
                  <text
                    x={tx}
                    y={p.to.y + size * 0.35 + subSize + 6}
                    textAnchor={anchorEnd}
                    fontSize={subSize}
                    fill="var(--uipack-fg)"
                    fillOpacity={0.72}
                  >
                    {layer.sub}
                  </text>
                ) : null}
              </g>
            </g>
          );
        })}
      {groups.map((g) => {
        if (!plates[g.from] || !plates[g.to] || g.from > g.to) throw new Error(`Exploded: group "${g.label}" spans no layers`);
        const out = labelSide === "left" ? 1 : -1;
        const corner = labelSide === "left" ? 1 : 3;
        const bx = plates[0].top[corner].x + out * 40;
        const top = plates[g.from].top[corner].y - 8;
        const bottom = plates[g.to].top[corner].y + thickness + 8;
        const lines = g.sub ?? [];
        const step = subSize + 6;
        const first = (top + bottom - lines.length * step) / 2 + groupSize * 0.35;
        const text = { x: bx + out * 20, textAnchor: out < 0 ? ("end" as const) : ("start" as const) };
        return (
          <g key={g.label} className="uipack-exploded__group">
            <path
              d={`M${bx - out * 12},${top} H${bx} V${bottom} H${bx - out * 12}`}
              fill="none"
              stroke="var(--uipack-fg)"
              strokeOpacity={0.45}
            />
            <text {...text} y={first} fontSize={groupSize} fontWeight={600} fill="var(--uipack-fg)">
              {g.label}
            </text>
            {lines.map((line, i) => (
              <text key={line} {...text} y={first + (i + 1) * step} fontSize={subSize} fill="var(--uipack-fg)" fillOpacity={0.72}>
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}
