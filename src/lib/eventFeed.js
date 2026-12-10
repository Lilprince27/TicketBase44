import { base44 } from "@/api/base44Client";

const MONTHS_PER_WINDOW = 5;
const WINDOW_COUNT = 8;
const PER_WINDOW = 3;

const isoDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// The coming years, sliced into equal windows.
export function eventWindows() {
  const now = new Date();
  return Array.from({ length: WINDOW_COUNT }, (_, i) => ({
    from: isoDate(new Date(now.getFullYear(), now.getMonth() + i * MONTHS_PER_WINDOW, 1)),
    to: isoDate(new Date(now.getFullYear(), now.getMonth() + (i + 1) * MONTHS_PER_WINDOW, 1)),
  }));
}

const keyOf = (event) => `${event.title}|${event.event_date}|${event.venue_name}`;

// The homepage feed takes a few events from each window and interleaves them, so
// the list shows a spread of real dates instead of one crowded day.
export async function fetchFeedPage(cursors = []) {
  const windows = eventWindows();
  const pages = await Promise.all(
    windows.map((w, i) =>
      base44.entities.Event.filter(
        { event_date: { $gte: w.from, $lt: w.to } },
        { sort: "event_date", limit: PER_WINDOW, ...(cursors[i] ? { cursor: cursors[i] } : {}) }
      )
    )
  );

  const seen = new Set();
  const items = [];
  const depth = Math.max(...pages.map((p) => (p.items || []).length));
  for (let row = 0; row < depth; row++) {
    for (const page of pages) {
      const item = (page.items || [])[row];
      if (!item) continue;
      const key = keyOf(item);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  }

  return {
    items,
    cursors: pages.map((p, i) => p.next_cursor || cursors[i] || null),
    hasMore: pages.some((p) => p.has_more),
  };
}