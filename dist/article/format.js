// src/article/format.ts
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatNoteDate(date) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!m) return date;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (month < 1 || month > 12 || day < 1 || day > days) return date;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
function linkDomain(href) {
  if (!/^https?:\/\//i.test(href.trim())) return void 0;
  try {
    return new URL(href.trim()).hostname.replace(/^www\./, "") || void 0;
  } catch {
    return void 0;
  }
}
var layerIndex = (index) => typeof index === "number" ? String(index).padStart(2, "0") : index;
var cx = (...names) => names.filter(Boolean).join(" ");
var fail = (part, message) => {
  throw new Error(`${part}: ${message}`);
};
export {
  cx,
  fail,
  formatNoteDate,
  layerIndex,
  linkDomain
};
