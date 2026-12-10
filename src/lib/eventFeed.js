import { base44 } from "@/api/base44Client";

const PAGE_SIZE = 30;

const isoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const keyOf = (event) => `${event.title}|${event.event_date}|${event.venue_name}`;

// The homepage feed is the upcoming listing, in date order: it starts today and
// runs forward, so every card carries its real date and venue.
export async function fetchFeedPage(cursors = []) {
  const today = isoDate(new Date());
  const page = await base44.entities.Event.filter(
    { event_date: { $gte: today } },
    { sort: "event_date", limit: PAGE_SIZE, ...(cursors[0] ? { cursor: cursors[0] } : {}) }
  );

  const seen = new Set();
  const items = [];
  for (const event of page.items || []) {
    const key = keyOf(event);
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(event);
  }

  return {
    items,
    cursors: [page.next_cursor || null],
    hasMore: !!page.has_more,
  };
}