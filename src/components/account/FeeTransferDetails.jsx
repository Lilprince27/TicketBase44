export default function FeeTransferDetails({ entity, record }) {
  const ticket = JSON.parse(record.ticket_snapshot || "{}");
  const email = record.recipient_email || (entity === "SharedTicket" ? record.accepted_by : "");
  const recipient = email || record.recipient_phone;
  const seats = [
    ticket.section_bay && `Section ${ticket.section_bay}`,
    ticket.row && `Row ${ticket.row}`,
    ticket.seat_number && `Seat ${ticket.seat_number}`,
  ].filter(Boolean).join(" · ");
  return (
    <div className="min-w-0 space-y-1 text-left">
      <p className="font-semibold">{record.event_name || ticket.event_name || "Transferred ticket"}</p>
      <p className="text-sm opacity-75">{record.event_date || ticket.event_date}</p>
      <p className="text-sm opacity-75">{record.venue_name || ticket.venue_name}</p>
      <p className="text-sm opacity-75">{seats || `Ticket ${ticket.serial_number || ticket.order_number || record.id.slice(-8)}`}</p>
      <p className="break-all text-sm"><span className="opacity-75">{email ? "Recipient email" : "Recipient phone"}: </span>{recipient || "Not recorded"}</p>
      {!email && record.recipient_phone && <p className="text-xs opacity-70">No email recorded for this SMS transfer.</p>}
      <p className="text-xs opacity-60">Sent {new Date(record.created_date).toLocaleString("en-AU")}</p>
    </div>
  );
}