// src/deck/consulting/scale.ts
var MIN_TEXT_PX = 20;
var CX_TYPE = {
  min: MIN_TEXT_PX,
  tick: 20,
  label: 22,
  value: 22,
  callout: 22,
  quadrant: 20
};
function linearScale(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0;
  const f = ((v) => span === 0 ? r0 : r0 + (v - d0) / span * (r1 - r0));
  f.domain = [d0, d1];
  f.range = [r0, r1];
  f.invert = (px) => r1 === r0 ? d0 : d0 + (px - r0) / (r1 - r0) * span;
  return f;
}
function niceStep(span, count = 5) {
  if (!(span > 0) || !Number.isFinite(span)) return 1;
  const raw = span / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * mag;
}
function niceTicks(min, max, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { domain: [0, 1], ticks: [0, 0.5, 1] };
  if (min === max) {
    const pad = Math.abs(min) || 1;
    min -= pad;
    max += pad;
  }
  if (min > max) [min, max] = [max, min];
  const span = max - min;
  if (!Number.isFinite(span)) return { domain: [min, max], ticks: [min, max] };
  const step = niceStep(span, count);
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks = [];
  const maxTicks = Math.max(1e3, Math.ceil(Math.max(1, count)) * 10);
  if (step > 0 && Number.isFinite(step) && Number.isFinite(lo) && Number.isFinite(hi)) {
    for (let v = lo, n = 0; v <= hi + step * 1e-6 && n < maxTicks; n++) {
      ticks.push(Number(v.toFixed(10)));
      const next = v + step;
      if (!(next > v)) break;
      v = next;
    }
  }
  return { domain: [lo, hi], ticks };
}
function zeroBasedDomain(values) {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  return lo === hi ? [0, 1] : [lo, hi];
}
function bandLayout(count, start, length, fill = 0.6, maxMark = 48) {
  if (count <= 0) return [];
  const size = length / count;
  const mark = Math.max(1, Math.min(size * fill, maxMark));
  return Array.from({ length: count }, (_, index) => {
    const s = start + index * size;
    return { index, start: s, size, markStart: s + (size - mark) / 2, mark, centre: s + size / 2 };
  });
}
function waterfallBars(steps) {
  let level = 0;
  return steps.map((s) => {
    if (s.total) {
      const v = s.value ?? level;
      level = v;
      return { label: s.label, kind: "total", value: v, from: 0, to: v };
    }
    const d = s.value ?? 0;
    const from = level;
    level += d;
    return { label: s.label, kind: d >= 0 ? "up" : "down", value: d, from, to: level };
  });
}
function stackSegments(values, percent = false) {
  const clean = values.map((v) => Number.isFinite(v) && v > 0 ? v : 0);
  const total = clean.reduce((a, b) => a + b, 0);
  let acc = 0;
  return clean.map((v, series) => {
    const share = total > 0 ? v / total : 0;
    const len = percent ? share * 100 : v;
    const seg = { series, value: values[series], from: acc, to: acc + len, share };
    acc += len;
    return seg;
  });
}
var harveyQuarters = (level) => Math.max(0, Math.min(4, Math.round(level)));
function harveyWedge(level, cx, cy, r) {
  const q = harveyQuarters(level);
  if (q === 0) return "";
  if (q === 4) return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const angle = q / 4 * Math.PI * 2;
  const x = cx + r * Math.sin(angle);
  const y = cy - r * Math.cos(angle);
  const large = q > 2 ? 1 : 0;
  return `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${large} 1 ${round(x)} ${round(y)}Z`;
}
function bubbleRadius(size, maxSize, maxRadius, minRadius = 8) {
  if (!(maxSize > 0) || !(size > 0)) return minRadius;
  return Math.max(minRadius, Math.sqrt(size / maxSize) * maxRadius);
}
function barPath(orientation, base, end, crossStart, thickness, radius = 4) {
  const len = Math.abs(end - base);
  const r = Math.max(0, Math.min(radius, len, thickness / 2));
  const dir = end >= base ? 1 : -1;
  if (orientation === "horizontal") {
    const y0 = crossStart;
    const y1 = crossStart + thickness;
    return [
      `M${round(base)} ${round(y0)}`,
      `H${round(end - dir * r)}`,
      `Q${round(end)} ${round(y0)} ${round(end)} ${round(y0 + r)}`,
      `V${round(y1 - r)}`,
      `Q${round(end)} ${round(y1)} ${round(end - dir * r)} ${round(y1)}`,
      `H${round(base)}Z`
    ].join("");
  }
  const x0 = crossStart;
  const x1 = crossStart + thickness;
  return [
    `M${round(x0)} ${round(base)}`,
    `V${round(end - dir * r)}`,
    `Q${round(x0)} ${round(end)} ${round(x0 + r)} ${round(end)}`,
    `H${round(x1 - r)}`,
    `Q${round(x1)} ${round(end)} ${round(x1)} ${round(end - dir * r)}`,
    `V${round(base)}Z`
  ].join("");
}
var round = (v) => Math.round(v * 100) / 100;
function textWidth(text, size, weight = 400) {
  let em = 0;
  for (const ch of text) {
    if (/[0-9]/.test(ch)) em += 0.58;
    else if (/[A-Z]/.test(ch)) em += /[MW]/.test(ch) ? 0.86 : 0.66;
    else if (/[a-z]/.test(ch)) em += /[mw]/.test(ch) ? 0.8 : /[iljtf]/.test(ch) ? 0.3 : 0.54;
    else if (ch === " ") em += 0.27;
    else if (/[.,:;'’|!]/.test(ch)) em += 0.28;
    else if (/[$%€£+−\-–—/()]/.test(ch)) em += 0.6;
    else em += 0.62;
  }
  return em * size * (weight === 600 ? 1.05 : 1);
}
function wrapToWidth(text, size, maxWidth, maxLines = 3) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && textWidth(next, size) > maxWidth && lines.length < maxLines - 1) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function spreadLabels(ys, gap, min = -Infinity, max = Infinity) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const placed = order.map((o) => Math.min(Math.max(o.y, min), max));
  for (let k = 1; k < placed.length; k++) placed[k] = Math.max(placed[k], placed[k - 1] + gap);
  const overflow = placed.length ? placed[placed.length - 1] - max : 0;
  if (overflow > 0) {
    placed[placed.length - 1] -= overflow;
    for (let k = placed.length - 2; k >= 0; k--) placed[k] = Math.min(placed[k], placed[k + 1] - gap);
  }
  const out = new Array(ys.length);
  order.forEach((o, k) => out[o.i] = placed[k]);
  return out;
}
function formatValue(value, options = {}) {
  const { decimals = 0, prefix = "", suffix = "", sign = false, compact = false } = options;
  let v = Math.abs(value);
  let unit = "";
  if (compact) {
    if (v >= 1e9) [v, unit] = [v / 1e9, "B"];
    else if (v >= 1e6) [v, unit] = [v / 1e6, "M"];
    else if (v >= 1e3) [v, unit] = [v / 1e3, "K"];
  }
  const body = v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const isZero = Number(body.replace(/,/g, "")) === 0;
  const s = value < 0 && !isZero ? "\u2212" : sign && !isZero ? "+" : "";
  return `${s}${prefix}${body}${unit}${suffix}`;
}
var formatter = (options = {}) => (v) => formatValue(v, options);
export {
  CX_TYPE,
  MIN_TEXT_PX,
  bandLayout,
  barPath,
  bubbleRadius,
  formatValue,
  formatter,
  harveyQuarters,
  harveyWedge,
  linearScale,
  niceStep,
  niceTicks,
  spreadLabels,
  stackSegments,
  textWidth,
  waterfallBars,
  wrapToWidth,
  zeroBasedDomain
};
