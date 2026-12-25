import { labelVoice } from "./label-voice";
import { useFontFloor } from "./scale";
import { useFigureHover, hoverAttrs, type Flow } from "./hover";

export interface LaneProps {
  /** Left edge and width of the column the header sits over. */
  x: number;
  w: number;
  y: number;
  title: string;
  /** Draw a faint vertical rule down to `h`. */
  h?: number;
  size?: number;
  /** Flow names of the column; the header fades with the rest when another flow is hovered. */
  flow?: Flow;
}

/** Mono column header in the style's label case (CLIENTS / PLATFORM / STORAGE). */
export function Lane({ x, w, y, title, h, size: size0 = 11, flow }: LaneProps) {
  const size = useFontFloor(size0);
  const hover = useFigureHover();
  return (
    <g data-uipack="lane" {...hoverAttrs(flow, undefined, hover)}>
      <text x={x + w / 2} y={y} textAnchor="middle" fontSize={size} fill="currentColor" {...labelVoice}>
        {title}
      </text>
      {h ? (
        <line x1={x + w} y1={y + 12} x2={x + w} y2={y + h} stroke="currentColor" strokeOpacity={0.15} strokeDasharray="2 6" />
      ) : null}
    </g>
  );
}
