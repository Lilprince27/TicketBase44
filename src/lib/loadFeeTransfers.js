import { base44 } from "@/api/base44Client";
import { historyTransferQuery, matchFeeTransfers } from "@/lib/feeTransferRecords";

export default async function loadFeeTransfers(email, cursor) {
  // Retained sending history is the source of truth. A deleted history must
  // never be reconstructed from an old wallet ticket or an orphaned share.
  const page = await base44.entities.TicketHistory.filter(
    { owner_email: email, action: "transferred" },
    { sort: "-created_date", limit: 25, ...(cursor ? { cursor } : {}) },
  );
  const sources = await Promise.all(["SharedTicket", "TicketTransfer"].map(async (entity) => {
    const query = historyTransferQuery(page.items, entity, email);
    const records = [];
    if (query) {
      let next;
      do {
        const candidates = await base44.entities[entity].filter(query, {
          sort: "-created_date", limit: 100, ...(next ? { cursor: next } : {}),
        });
        records.push(...candidates.items);
        next = candidates.has_more ? candidates.next_cursor : null;
      } while (next);
    }
    return { entity, records };
  }));
  return { ...page, items: matchFeeTransfers(page.items, sources) };
}