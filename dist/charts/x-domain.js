// src/charts/x-domain.ts
var ISO = /^(\d{4})-(\d{2})(?:-(\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?)?$/;
function asNumber(x) {
  return x.trim() !== "" && Number.isFinite(Number(x)) ? Number(x) : null;
}
function asTime(x) {
  const match = ISO.exec(x);
  if (!match) return null;
  const [, year, month, day = "01", clock = "00:00", offset = "Z"] = match;
  const time = Date.parse(`${year}-${month}-${day}T${clock}${offset}`);
  return Number.isFinite(time) ? time : null;
}
function xValue(xs) {
  if (xs.length === 0) return null;
  return [asNumber, asTime].find((value) => xs.every((x) => value(x) !== null)) ?? null;
}
function xDomainOf(series) {
  const xs = [...new Set(series.flatMap((s) => s.points.map((point) => point.x)))];
  const value = xValue(xs);
  return value ? xs.sort((a, b) => (value(a) ?? 0) - (value(b) ?? 0)) : xs;
}
function markerIndex(domain, x) {
  const exact = domain.indexOf(x);
  if (exact >= 0) return exact;
  const value = xValue([...domain, x]);
  const at = value?.(x);
  return value && at != null ? domain.findIndex((key) => (value(key) ?? 0) >= at) : -1;
}
export {
  markerIndex,
  xDomainOf,
  xValue
};
