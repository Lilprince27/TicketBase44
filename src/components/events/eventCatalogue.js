export const catalogueToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

export const catalogueFilter = () => ({
  source_verified: true,
  $or: [{ event_date: { $gte: catalogueToday() } }, { last_event_date: { $gte: catalogueToday() } }, { end_date: { $gte: catalogueToday() } }, { is_waitlist: true }],
});

const formatDay = (value) => {
  const day = String(value || "").match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (!day) return "";
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) return "";
  return date.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace(/,/g, "");
};

export function catalogueDate(event) {
  const start = formatDay(event.event_date);
  if (!start) return "Dates to be announced";
  const end = formatDay(event.end_date);
  const time = event.event_time || String(event.event_date).match(/T(\d{2}:\d{2})/)?.[1];
  const match = String(time || "").match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  const timeLabel = match ? ` · ${Number(match[1]) % 12 || 12}:${match[2]}${Number(match[1]) >= 12 ? "pm" : "am"}` : "";
  return `${start}${end && end !== start ? ` - ${end}` : ""}${timeLabel}`;
}

export const upcomingSessions = (event) => (event.sessions || []).filter((session) => (session.end_date || session.event_date) >= catalogueToday());

export function toEventCard(event) {
  const next = upcomingSessions(event)[0];
  const selected = next ? { ...event, end_date: "", event_time: "", ...next } : event;
  return {
    id: event.id, title: event.title, subtitle: event.subtitle || "",
    image: event.image_url, venue: [selected.venue_name, selected.city].filter(Boolean).join(", "),
    date: catalogueDate(selected), rawDate: selected.event_date || "", category: event.category || "",
    description: "", raw: event,
  };
}