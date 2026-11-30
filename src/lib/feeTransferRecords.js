export function transferTime(value) {
  if (!value) return NaN;
  return Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`);
}

export function transferRecipient(record, history = {}) {
  const sharedContact = history.details?.match(/^Shared to (.+) \(sender retains ticket\)$/)?.[1] || "";
  return {
    email: record.recipient_email || record.accepted_by || history.recipient_email || "",
    phone: record.recipient_phone || history.recipient_phone || (/^[+\d][\d\s().+-]{7,}$/.test(sharedContact) ? sharedContact : ""),
  };
}

export function isCurrentTransfer(entity, record, now = Date.now()) {
  if (!record) return false;
  if (entity === "SharedTicket") return !record.rejected_by && !record.rejected_date;
  return record.status === "accepted" || (record.status === "pending" && transferTime(record.expires_at) > now);
}

// Legacy histories have no transfer ID. Restrict candidates to their exact
// contact and sending window, never the wallet's ticket creation/event date.
const legacyWindow = (entity) => entity === "SharedTicket" ? 10000 : 3600000;

export function historyTransferQuery(histories, entity, email) {
  const clauses = histories.flatMap((history) => {
    if (history.transfer_id) return history.transfer_entity === entity ? [{ id: history.transfer_id }] : [];
    if (history.details?.startsWith("Shared to ") && entity !== "SharedTicket") return [];
    if (/^(Bulk transfer to |Ticket transfer initiated to )/.test(history.details || "") && entity !== "TicketTransfer") return [];
    const { email: recipientEmail, phone } = transferRecipient({}, history);
    const contact = entity === "SharedTicket" && phone ? { recipient_phone: phone } : recipientEmail ? { recipient_email: recipientEmail } : null;
    const end = transferTime(history.created_date);
    if (!contact || !Number.isFinite(end)) return [];
    return [{ ...contact, created_date: { $gte: new Date(end - legacyWindow(entity)).toISOString(), $lte: new Date(end).toISOString() } }];
  });
  if (!clauses.length) return null;
  const owner = { [entity === "SharedTicket" ? "owner_email" : "sender_email"]: email };
  const active = entity === "SharedTicket"
    ? { $and: [{ $or: [{ rejected_by: { $exists: false } }, { rejected_by: { $in: [null, ""] } }] }, { $or: [{ rejected_date: { $exists: false } }, { rejected_date: { $in: [null, ""] } }] }] }
    : { $or: [{ status: "accepted" }, { status: "pending", expires_at: { $gt: new Date().toISOString() } }] };
  return { $and: [owner, active, { $or: clauses }] };
}

export function matchFeeTransfers(histories, sources) {
  const used = new Set();
  const linked = new Set(histories.map((history) => `${history.transfer_entity}:${history.transfer_id}`));
  const candidates = sources.flatMap(({ entity, records }) => records.map((record) => ({ entity, record })));
  return histories.flatMap((history) => {
    const matches = candidates.filter(({ entity, record }) => {
      if (used.has(`${entity}:${record.id}`) || !isCurrentTransfer(entity, record)) return false;
      if (history.transfer_id) return history.transfer_entity === entity && history.transfer_id === record.id;
      if (linked.has(`${entity}:${record.id}`)) return false;
      if (history.details?.startsWith("Shared to ") && entity !== "SharedTicket") return false;
      if (/^(Bulk transfer to |Ticket transfer initiated to )/.test(history.details || "") && entity !== "TicketTransfer") return false;
      const ticket = JSON.parse(record.ticket_snapshot || "{}");
      const contact = transferRecipient({}, history);
      const sameContact = contact.phone ? record.recipient_phone === contact.phone : contact.email && record.recipient_email?.toLowerCase() === contact.email.toLowerCase();
      const elapsed = transferTime(history.created_date) - transferTime(record.created_date);
      return sameContact && elapsed >= 0 && elapsed <= legacyWindow(entity) &&
        (record.event_name || ticket.event_name) === history.ticket_name &&
        (!ticket.id || !history.ticket_id || ticket.id === history.ticket_id);
    });
    // Never guess a recipient's ticket when legacy records are ambiguous.
    if (matches.length !== 1) return [];
    const selected = matches[0];
    used.add(`${selected.entity}:${selected.record.id}`);
    return [{ ...selected, history }];
  });
}