import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { useHydrated, useIsoLayoutEffect, useLatest } from "../env";
import { beat, clamp01, easeInOut, easeOutQuint, mix, onFrame, playTiming } from "./clock";
import { PlayButton } from "./PlayButton";
import {
  arcPath,
  DIAL,
  DIAL_GOAL as GOAL,
  DIAL_RIM as RIM,
  goalPath,
  groupAt,
  layoutSpokes,
  planGroup,
  planStory,
  polar,
  ringPath,
  shortestTurn,
  type SpokeGroup,
  type SpokeRing,
} from "./spokes";
import { createSpokePainter, SPOKE_WIDTH } from "./spokePainter";
import { usePlayback, type Playback } from "./usePlayback";

export type { SpokeGroup, SpokeRing } from "./spokes";

export interface SpokeDialRing extends SpokeRing {
  label: string;
  /** How many spokes stop here, shown at the end of the ring's row. */
  count: number;
  /** Any CSS colour. Default the page's second ink. */
  tone?: string;
  /** What the ring means, as a tooltip on its row. */
  hint?: string;
}

/** What changed the picked group: the slider, a click or tap on the dial, or Replay clearing it. */
export type SpokeDialSource = "slider" | "pointer" | "replay";

export interface SpokeDialProps {
  /** In the order they stand round the dial. Neighbours with one `sector` share a label. */
  groups: SpokeGroup[];
  sectors: Array<{ id: string; label: string }>;
  /** Outermost first. */
  rings: SpokeDialRing[];
  /** The first row: every spoke that left the rim. */
  total: { label: string; value: number };
  /** The last row, and the number in the middle. It never counts up. */
  goal: { label: string; value: number };
  /** Index of the picked group, or null. */
  value: number | null;
  onChange: (value: number | null, by: SpokeDialSource, spokes?: Element) => void;
  /** The group under a mouse, or null. The host shows its reading while it lasts. */
  onPeek?: (index: number | null) => void;
  /** The group the slider and the rim mark rest on while none is picked. */
  home?: number;
  /** Names the slider. */
  label: string;
  /** The slider's value in words. */
  describe: (index: number) => string;
  /** What the button plays, after its word: "Replay the count". */
  playLabel: string;
  /** The dial's own box, for a host that places something by it. */
  figureRef?: RefObject<HTMLDivElement | null>;
  /** Names this telling: it does not start by itself again when the reader comes back to the page. */
  once?: string;
  className?: string;
}

/** A mouse has to stay and move this much before it ends the story: crossing the dial does not. */
const INTENT = { ms: 260, px: 24 };

const vars = (values: Record<`--${string}`, string | number | undefined>) => values as CSSProperties;

/**
 * Every spoke runs from the rim towards the number in the middle and stops at the ring of its
 * outcome. The rings straighten into the rows of a small table that counts what has stopped. The
 * finished drawing is SVG; a run is drawn on a canvas over it and hands back to the same picture.
 * Then a pulse goes once down each spoke on a `live` ring, to its tip and no further.
 */
export function SpokeDial(props: SpokeDialProps) {
  const { groups, sectors, rings, total, goal, value, home = 0, label, describe, playLabel, once, figureRef, className } = props;
  const layout = useMemo(() => layoutSpokes(groups, rings), [groups, rings]);
  const story = useMemo(() => planStory(layout, rings), [layout, rings]);
  const labels = useMemo(() => new Map(sectors.map((s) => [s.id, s.label])), [sectors]);
  const uid = useId().replace(/[^\w-]/g, "");

  const own = useRef<HTMLDivElement>(null);
  const root = figureRef ?? own;
  const svg = useRef<SVGSVGElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<SVGPathElement>(null);
  const latest = useLatest(props);

  const ready = useHydrated();
  const [peeked, setPeeked] = useState<number | null>(null);
  const [lit, setLit] = useState<string | null>(null);
  /** A run has just ended: the live spokes answer once. */
  const [echo, setEcho] = useState(false);
  const focus = peeked ?? value;
  const shown = focus ?? home;

  const peek = (index: number | null) => {
    if (index === peeked) return;
    setPeeked(index);
    latest.current.onPeek?.(index);
  };

  /* ---------- The story ---------- */
  const painter = useMemo(() => createSpokePainter(layout, rings), [layout, rings]);
  const before = useRef(1);
  const draw = useCallback(
    (p: number) => {
      const el = root.current;
      if (!el || !canvas.current) return;
      const back = p < before.current;
      before.current = p;
      if (!painter.open(canvas.current)) return;
      const now = p >= 1 ? null : back ? painter.fade(p) : painter.play(story, p * story.duration);
      dress(el, now, back ? p : beat(p * story.duration, story.answer + 90, story.duration), back);
      if (!now) painter.clear();
    },
    [painter, story, root],
  );
  const playback = usePlayback(root, { duration: story.duration, draw, rewind: 640, once, onLand: () => setEcho(true) });
  const { canPlay, phase, seek } = playback;
  /** Whatever the reader does ends the story, and one that has not started yet no longer will. */
  const settle = useCallback(() => seek(1), [seek]);

  /* ---------- One group again, when it is picked ---------- */
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (value === null) return;
    settle();
    const line = svg.current?.querySelector<SVGPathElement>(`[data-group="${value}"]`);
    if (!canPlay || !line || !canvas.current || !painter.open(canvas.current)) return;
    const plan = planGroup(layout, rings, value);
    let spent = 0;
    line.dataset.running = "";
    painter.play(plan, 0, false);
    const end = () => {
      stop();
      delete line.dataset.running;
      painter.clear();
    };
    const stop = onFrame((_, dt) => {
      spent += dt;
      if (spent >= plan.duration) return end();
      if (canvas.current && painter.open(canvas.current)) painter.play(plan, spent, false);
    });
    return end;
  }, [value, canPlay, layout, rings, painter, settle]);

  /* ---------- The mark on the rim ---------- */
  const markArc = (index: number) => {
    const { from, to } = layout.groups[index];
    return { mid: (from + to) / 2, half: Math.max(1.1, Math.abs(from - to)) / 2 };
  };
  const target = markArc(shown);
  const at = useRef(target);
  useIsoLayoutEffect(() => {
    const el = mark.current;
    const from = at.current;
    const turn = shortestTurn(from.mid, target.mid);
    if (!el || !canPlay || (Math.abs(turn) < 0.01 && from.half === target.half)) {
      at.current = target;
      return;
    }
    let spent = 0;
    const place = (q: number) => {
      at.current = q >= 1 ? target : { mid: from.mid + turn * q, half: mix(from.half, target.half, q) };
      el.setAttribute("d", markPath(at.current));
    };
    place(0);
    const stop = onFrame((_, dt) => {
      spent += dt;
      place(easeOutQuint(clamp01(spent / playTiming.slow)));
      if (spent >= playTiming.slow) stop();
    });
    return stop;
  }, [target.mid, target.half, canPlay]);

  /* ---------- After a run ---------- */
  const live = useMemo(() => layout.spokes.filter((s) => rings[s.ring].live), [layout, rings]);
  const controls: Playback = {
    ...playback,
    toggle: () => {
      if (phase === "rest" && value !== null) latest.current.onChange(null, "replay");
      playback.toggle();
    },
  };

  /* ---------- Pointer and keyboard ---------- */
  function locate(e: { clientX: number; clientY: number }): number | null {
    const box = svg.current?.getBoundingClientRect();
    if (!box?.width) return null;
    const scale = DIAL / box.width;
    const hit = groupAt(layout, (e.clientX - box.left) * scale, (e.clientY - box.top) * scale);
    return hit < 0 ? null : hit;
  }
  const came = useRef<{ t: number; x: number; y: number } | null>(null);
  function onPointerMove(e: PointerEvent) {
    if (e.pointerType !== "mouse" || phase === "rest") return;
    came.current ??= { t: e.timeStamp, x: e.clientX, y: e.clientY };
    const { t, x, y } = came.current;
    if (e.timeStamp - t >= INTENT.ms && Math.hypot(e.clientX - x, e.clientY - y) >= INTENT.px) settle();
  }
  function pick(index: number | null, by: SpokeDialSource) {
    peek(null);
    if (index === null) settle();
    latest.current.onChange(index, by, index === null ? undefined : (spokesOf(svg.current, index) ?? undefined));
  }
  /** The slider handles arrows, Home and End; these add a jump between sectors and a way out. */
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") return pick(null, "slider");
    if (e.key !== "PageDown" && e.key !== "PageUp") return;
    e.preventDefault();
    const starts = groups.flatMap((g, i) => (i === 0 || g.sector !== groups[i - 1].sector ? [i] : []));
    pick(
      e.key === "PageDown"
        ? (starts.find((i) => i > shown) ?? groups.length - 1)
        : (starts.reverse().find((i) => i < shown) ?? 0),
      "slider",
    );
  }

  return (
    <div
      ref={root}
      className={["uipack-spoke-dial", className].filter(Boolean).join(" ")}
      data-focus={focus === null ? undefined : ""}
      data-lit={lit === null ? undefined : ""}
      onPointerLeave={() => {
        came.current = null;
      }}
      onPointerMove={onPointerMove}
    >
      <input
        type="range"
        className="uipack-spoke-dial__slider"
        min={1}
        max={groups.length}
        value={shown + 1}
        disabled={!ready}
        aria-label={label}
        aria-valuetext={describe(shown)}
        onChange={(e) => pick(Number(e.target.value) - 1, "slider")}
        onKeyDown={onKeyDown}
      />
      <div className="uipack-spoke-dial__face">
        <svg
          ref={svg}
          viewBox={`0 0 ${DIAL} ${DIAL}`}
          aria-hidden="true"
          onPointerMove={(e) => e.pointerType === "mouse" && phase === "rest" && peek(locate(e))}
          onPointerLeave={() => peek(null)}
          onClick={(e) => {
            // What is lit is what is picked, also on the line between two groups.
            const hit = peeked ?? locate(e);
            pick(hit === value ? null : hit, "pointer");
          }}
        >
          <g className="uipack-spoke-dial__rings">
            <path d={ringPath(RIM)} />
            {rings.map((r) => (
              <path
                key={r.id}
                d={ringPath(r.r)}
                data-ring={r.id}
                data-on={lit === r.id ? "" : undefined}
                style={vars({ "--play-tone": r.tone })}
              />
            ))}
            <path d={goalPath()} />
          </g>
          <g className="uipack-spoke-dial__spokes">
            {layout.groups.map((g, i) => {
              const ring = rings.find((r) => r.id === g.ring)!;
              return (
                <path
                  key={g.id}
                  d={g.d}
                  data-group={i}
                  data-on={focus === i || lit === g.ring ? "" : undefined}
                  strokeWidth={SPOKE_WIDTH[ring.live ? "live" : "stopped"]}
                  style={vars({ "--play-tone": ring.tone })}
                />
              );
            })}
          </g>
          <path className="uipack-spoke-dial__goal" d={goalPath()} pathLength={1} />
          <path ref={mark} className="uipack-spoke-dial__mark" d={markPath(target)} data-rest={focus === null ? "" : undefined} />
          <g className="uipack-spoke-dial__sectors">
            {layout.sectors.map((s) => {
              const mid = (s.from + s.to) / 2;
              const flip = mid < -90 && mid > -270;
              const id = `${uid}-${s.id}`;
              const reach = Math.max(s.from - s.to, 34) / 2;
              return (
                <g key={s.id}>
                  <path id={id} d={arcPath(RIM + (flip ? 27 : 16), mid + reach, mid - reach, flip)} />
                  <text>
                    <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
                      {labels.get(s.id)}
                    </textPath>
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <canvas ref={canvas} className="uipack-spoke-dial__run" aria-hidden="true" />
        {canPlay ? (
          <div
            className="uipack-spoke-dial__pulses"
            data-on={echo && phase === "rest" && value === null ? "" : undefined}
            aria-hidden="true"
          >
            {live.map((s, i) => (
              <i
                key={s.angle}
                style={vars({ "--a": `${s.angle.toFixed(2)}deg`, "--r": rings[s.ring].r, "--i": i / live.length })}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="uipack-spoke-dial__centre" aria-hidden="true">
        {goal.value}
      </div>

      <dl className="uipack-spoke-dial__rows">
        <div style={vars({ "--r": RIM })}>
          <dt>{total.label}</dt>
          <dd>
            <Counted value={total.value} />
          </dd>
        </div>
        {rings.map((r, i) => (
          <div
            key={r.id}
            title={r.hint}
            data-ring={r.id}
            style={vars({ "--r": r.r, "--gap": (rings[i - 1]?.r ?? RIM) - r.r })}
            onPointerEnter={(e) => e.pointerType === "mouse" && setLit(r.id)}
            onPointerLeave={() => setLit(null)}
          >
            <dt>{r.label}</dt>
            <dd>
              <Counted value={r.count} />
            </dd>
          </div>
        ))}
        <div style={vars({ "--r": GOAL })} data-goal="">
          <dt>{goal.label}</dt>
          <dd>{goal.value}</dd>
        </div>
      </dl>

      <div className="uipack-spoke-dial__nums" aria-hidden="true">
        {layout.sectors.map((s, i) => {
          const [x, y] = polar(RIM + 26, (s.from + s.to) / 2);
          return (
            <span key={s.id} style={{ left: `${(x / DIAL) * 100}%`, top: `${(y / DIAL) * 100}%` }}>
              {i + 1}
            </span>
          );
        })}
      </div>

      <PlayButton playback={controls} label={playLabel} className="uipack-spoke-dial__play" />
    </div>
  );
}

const spokesOf = (svg: SVGSVGElement | null, index: number) => svg?.querySelector(`[data-group="${index}"]`);
const markPath = ({ mid, half }: { mid: number; half: number }) => arcPath(RIM + 6, mid + half, mid - half);

/** The real number stays in the page and holds the width; a run writes its count over it. */
function Counted({ value }: { value: number }) {
  return (
    <span className="uipack-tick">
      <span className="uipack-tick__hold">{value}</span>
      <span className="uipack-tick__run" aria-hidden="true" />
    </span>
  );
}

/** Everything a run changes outside the canvas. `now` is null for the finished picture. */
function dress(
  el: HTMLElement,
  now: { left: number; stopped: number[]; sectors: number[] } | null,
  answer: number,
  back: boolean,
) {
  el.toggleAttribute("data-story", now !== null);
  const counts = el.querySelectorAll<HTMLElement>(".uipack-tick__run");
  const goal = el.querySelector<SVGElement>(".uipack-spoke-dial__goal")!;
  const centre = el.querySelector<HTMLElement>(".uipack-spoke-dial__centre")!;
  const names = el.querySelectorAll<SVGElement>(".uipack-spoke-dial__sectors text");
  if (!now) {
    for (const c of counts) {
      delete c.dataset.value;
      c.style.opacity = "";
    }
    goal.style.strokeDasharray = goal.style.opacity = "";
    centre.style.opacity = "";
    for (const n of names) n.style.opacity = "";
    return;
  }
  [now.left, ...now.stopped].forEach((n, i) => {
    const text = String(n);
    if (counts[i].dataset.value !== text) counts[i].dataset.value = text;
    counts[i].style.opacity = back ? answer.toFixed(3) : "";
  });
  goal.style.strokeDasharray = back ? "" : `${easeInOut(clamp01(answer * 1.2)).toFixed(4)} 1`;
  goal.style.opacity = back ? answer.toFixed(3) : "";
  centre.style.opacity = mix(0.3, 1, back ? answer : beat(answer, 0.45, 1)).toFixed(3);
  names.forEach((n, i) => {
    n.style.opacity = mix(0.4, 1, now.sectors[i]).toFixed(2);
  });
}
