import { base44 } from "@/api/base44Client";

export default function recordTransferHistory({ entity, transfer, ticket, senderEmail, details }) {
  return base44.entities.TicketHistory.create({
    ticket_id: ticket.id,
    ticket_name: ticket.event_name,
    owner_email: senderEmail,
    actor_email: senderEmail,
    action: "transferred",
    transfer_entity: entity,
    transfer_id: transfer.id,
    recipient_email: transfer.recipient_email || "",
    recipient_phone: transfer.recipient_phone || "",
    details,
  });
}