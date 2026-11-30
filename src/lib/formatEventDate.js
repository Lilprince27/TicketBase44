const MONTHS = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function parseEventDate(raw) {
  const s = String(raw || "").replace(/[·•]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return null;

  const dm = s.match(/(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);
  if (dm) {
    const month = MONTHS[dm[2].toLowerCase().slice(0, 3)];
    if (month !== undefined) {
      const tm = s.match(/(\d{1,2})(?:[:.](\d{2}))?\s*([ap])\.?m/i);
      let hours = 0;
      let minutes = 0;
      if (tm) {
        hours = Number(tm[1]) % 12;
        minutes = Number(tm[2] || 0);
        if (/p/i.test(tm[3])) hours += 12;
      }
      return { date: new Date(Number(dm[3]), month, Number(dm[1])), hours, minutes, hasTime: !!tm };
    }
  }

  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return { date: parsed, hours: parsed.getHours(), minutes: parsed.getMinutes(), hasTime: /[:\d]\s*[ap]\.?m/i.test(s) || /\d{1,2}:\d{2}/.test(s) };
  }
  return null;
}

/**
 * Full, unabbreviated event date, e.g. "Saturday, 9 November 2025 5:00 PM".
 */
export function formatFullEventDate(raw) {
  const parsed = parseEventDate(raw);
  if (!parsed) return raw || "-";

  const weekday = parsed.date.toLocaleDateString("en-AU", { weekday: "long" });
  const month = parsed.date.toLocaleDateString("en-AU", { month: "long" });
  const datePart = `${weekday}, ${parsed.date.getDate()} ${month} ${parsed.date.getFullYear()}`;

  if (!parsed.hasTime) return datePart;

  const suffix = parsed.hours >= 12 ? "PM" : "AM";
  const hour12 = parsed.hours % 12 || 12;
  const timePart = `${hour12}:${String(parsed.minutes).padStart(2, "0")} ${suffix}`;
  return `${datePart} ${timePart}`;
}