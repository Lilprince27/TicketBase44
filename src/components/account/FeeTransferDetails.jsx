import { transferRecipient, transferTime } from "@/lib/feeTransferRecords";

export default function FeeTransferDetails({ record, history }) {
  const ticket = JSON.parse(record.ticket_snapshot || "{}");
  const { email, phone } = transferRecipient(record, history);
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
      <p className="break-all text-sm"><span className="opacity-75">Recipient email: </span>{email || "Not yet recorded"}</p>
      {phone && <p className="break-all text-sm"><span className="opacity-75">Recipient phone: </span>{phone}</p>}
      {!email && phone && <p className="text-xs opacity-70">The email will appear when this SMS recipient adds it to the transfer.</p>}
      <p className="text-xs opacity-60">Sent {new Date(transferTime(record.created_date)).toLocaleString("en-AU")}</p>
    </div>
  );
}