import { base44 } from "@/api/base44Client";
import { catalogueFilter } from "@/components/events/eventCatalogue";

const PAGE_SIZE = 30;

const keyOf = (event) => `${event.title}|${event.event_date}|${event.venue_name}`;

// Only source-checked Ticketek records may enter the public feed.
export async function fetchFeedPage(cursors = []) {
  const page = await base44.entities.Event.filter(
    { ...catalogueFilter(), is_waitlist: false },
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