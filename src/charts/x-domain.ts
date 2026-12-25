/** The x keys of a SeriesChart, in the order they are drawn. */

const ISO = /^(\d{4})-(\d{2})(?:-(\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?)?$/;

function asNumber(x: string): number | null {
  return x.trim() !== "" && Number.isFinite(Number(x)) ? Number(x) : null;
}

/** An ISO date's time. One without an offset is read as UTC, so a server and a browser agree. */
function asTime(x: string): number | null {
  const match = ISO.exec(x);
  if (!match) return null;
  const [, year, month, day = "01", clock = "00:00", offset = "Z"] = match;
  const time = Date.parse(`${year}-${month}-${day}T${clock}${offset}`);
  return Number.isFinite(time) ? time : null;
}

/** The value to sort by when every key is a number, or every key is an ISO date; else null. */
export function xValue(xs: readonly string[]): ((x: string) => number | null) | null {
  if (xs.length === 0) return null;
  return [asNumber, asTime].find((value) => xs.every((x) => value(x) !== null)) ?? null;
}

/**
 * Every series' keys, once each, in the order they first appear. Names such as "Jul" and "Aug"
 * have no order but the author's, so only keys that are all numbers or all ISO dates are sorted.
 */
export function xDomainOf(series: readonly { points: readonly { x: string }[] }[]): string[] {
  const xs = [...new Set(series.flatMap((s) => s.points.map((point) => point.x)))];
  const value = xValue(xs);
  return value ? xs.sort((a, b) => (value(a) ?? 0) - (value(b) ?? 0)) : xs;
}

/**
 * Where a marker sits: on its own key, or for numbers and dates on the first key after it. -1 when
 * it has no place.
 */
export function markerIndex(domain: readonly string[], x: string): number {
  const exact = domain.indexOf(x);
  if (exact >= 0) return exact;
  const value = xValue([...domain, x]);
  const at = value?.(x);
  return value && at != null ? domain.findIndex((key) => (value(key) ?? 0) >= at) : -1;
}
