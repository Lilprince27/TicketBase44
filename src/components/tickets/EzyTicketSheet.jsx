import TicketekLogo from "@/components/TicketekLogo";
import { formatFullEventDate } from "@/lib/formatEventDate";

const BLUE = "#0077c8";
const YELLOW = "#fcd654";
const INK = "#111111";
const HAIR = "#cfd8e3";

function Field({ label, value, valueSize = 14, labelSize = 8 }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: labelSize, letterSpacing: 1, fontWeight: 700, color: "#4a4a4a", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: valueSize, fontWeight: 700, color: INK, lineHeight: 1.25, wordBreak: "break-word" }}>{value || "-"}</div>
    </div>
  );
}

function QrBlock({ src, serial }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      {src ? (
        <img src={src} alt="" style={{ width: 106, height: 106, display: "block" }} />
      ) : (
        <div style={{ width: 106, height: 106, background: "#eef2f6" }} />
      )}
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.4, color: INK, textAlign: "center" }}>
        {serial || "-"}
      </div>
    </div>
  );
}

function PhoneQr({ src }) {
  return (
    <div
      style={{
        width: 62,
        height: 96,
        border: "2px solid #9aa7b4",
        borderRadius: 9,
        background: "#ffffff",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {src ? (
        <img src={src} alt="" style={{ width: 46, height: 46, display: "block" }} />
      ) : (
        <div style={{ width: 46, height: 46, background: "#eef2f6" }} />
      )}
      <div style={{ position: "absolute", bottom: 5, left: "50%", transform: "translateX(-50%)", width: 16, height: 4, borderRadius: 2, background: "#9aa7b4" }} />
    </div>
  );
}

function PatternBackdrop() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 300 300" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
      <rect width="300" height="300" fill="#ffffff" />
      <polygon points="0,0 120,0 60,120" fill="#e8f1fb" />
      <polygon points="120,0 300,0 300,140 60,120" fill="#f2f7fd" />
      <polygon points="0,120 60,120 0,300" fill="#f4f8fd" />
      <polygon points="60,120 300,140 300,300 0,300" fill="#eaf2fb" />
      <polygon points="60,120 150,200 90,300 0,300 0,120" fill="#f7fafd" />
      <polygon points="150,200 300,140 300,300 90,300" fill="#eef5fc" />
    </svg>
  );
}

/**
 * A4-proportioned replica of the official Ticketek ezyTicket PDF,
 * carrying the transferred ticket's own event data.
 *
 * `imageSrc` and `qrSrc` are pre-fetched data URLs (see lib/ticketPdfAssets)
 * so the event picture and the scannable code always render into the PDF.
 */
export default function EzyTicketSheet({ ticket, imageSrc = "", qrSrc = "" }) {
  const t = ticket || {};
  const holder = t.holder_name || t.recipient_name || "-";
  const eventDate = formatFullEventDate(t.event_date);

  return (
    <div
      style={{
        width: 794,
        background: "#ffffff",
        color: INK,
        fontFamily: "Helvetica, Arial, sans-serif",
        boxSizing: "border-box",
        paddingBottom: 26,
      }}
    >
      {/* Blue header bar */}
      <div style={{ background: BLUE, height: 52, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <TicketekLogo size={24} variant="white" />
          <span style={{ color: "#ffffff", fontSize: 18, fontWeight: 800, letterSpacing: 2 }}>TICKETEK</span>
        </div>
        <span style={{ color: "#ffffff", fontSize: 12.5, fontWeight: 700, letterSpacing: 1.2 }}>THIS IS YOUR EZYTICKET PURCHASE</span>
      </div>

      {/* Event details */}
      <div style={{ display: "flex", gap: 24, padding: "22px 22px 0" }}>
        <div style={{ flex: 1 }}>
          <Field label="Event" value={t.event_name} valueSize={18} />
          <Field label="Date" value={eventDate} valueSize={13} />
          <Field label="Venue" value={t.venue_name} valueSize={13} />
          <Field label="Held by" value={holder} valueSize={13} />
        </div>
        <div style={{ width: 250 }}>
          <Field label="Confirmation No" value={t.order_number || t.transaction_number} valueSize={13} />
          <Field label="Account No" value={t.pax_number} valueSize={13} />
          <div style={{ background: "#e6e6e6", padding: "12px 14px", marginTop: 4 }}>
            <div style={{ fontStyle: "italic", fontWeight: 700, fontSize: 11, lineHeight: 1.5, color: "#2b2b2b" }}>
              PLEASE TREAT YOUR EZYTICKET LIKE CASH
            </div>
            <div style={{ fontStyle: "italic", fontWeight: 700, fontSize: 11, lineHeight: 1.5, color: "#2b2b2b", marginTop: 2 }}>
              PLEASE PRINT THIS TICKET
            </div>
          </div>
        </div>
      </div>

      {/* Promotional image + mobile ticket callout */}
      <div style={{ display: "flex", gap: 14, padding: "18px 22px 0" }}>
        <div data-ezy-artwork style={{ flex: 1, height: 216, position: "relative", overflow: "hidden", background: "linear-gradient(135deg, #0b2b4a 0%, #164b7d 55%, #0b2b4a 100%)" }}>
          {imageSrc ? (
            <img data-ezy-artwork-image src={imageSrc} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.72) 100%)" }} />
          <div style={{ position: "absolute", left: 18, right: 18, bottom: 16 }}>
            <div style={{ color: "#ffffff", fontSize: 11, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", opacity: 0.9 }}>
              {t.presenter || "Ticketek"}
            </div>
            <div style={{ color: "#ffffff", fontSize: 26, fontWeight: 800, lineHeight: 1.1, marginTop: 4, textTransform: "uppercase" }}>
              {t.event_name || "Event"}
            </div>
          </div>
        </div>
        <div style={{ width: 160, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <PhoneQr src={qrSrc} />
          <div style={{ background: YELLOW, padding: "10px 10px", fontSize: 9, fontWeight: 700, lineHeight: 1.4, textAlign: "center", color: "#1a1a1a", textTransform: "uppercase", letterSpacing: 0.2 }}>
            Choose mobile tickets delivery to have tickets sent directly to your phone.
          </div>
        </div>
      </div>

      {/* Ticket body */}
      <div style={{ display: "flex", margin: "18px 22px 0", border: `1px solid ${HAIR}`, height: 296 }}>
        {/* Scannable code */}
        <div style={{ width: 140, display: "flex", alignItems: "center", justifyContent: "center", borderRight: `1px solid ${HAIR}` }}>
          <QrBlock src={qrSrc} serial={t.serial_number} />
        </div>

        {/* Centre panel */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", padding: 16 }}>
          <PatternBackdrop />
          <div style={{ position: "relative" }}>
            <div style={{ display: "inline-block", border: `1.5px solid ${INK}`, padding: "7px 12px", fontSize: 13, fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.6, background: "#ffffff" }}>
              {t.ticket_type || "General Admission"}
            </div>
            <div style={{ marginTop: 14, fontSize: 10, fontWeight: 700, letterSpacing: 0.8, color: "#33475b", textTransform: "uppercase" }}>
              {t.price || ""}
            </div>
          </div>
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, display: "flex", gap: 12 }}>
            {[
              { label: "Door/Gate", value: t.entry_gate || t.door_area },
              { label: "Event", value: t.event_code },
            ].map((box) => (
              <div key={box.label} style={{ flex: 1, border: `1px solid ${HAIR}`, background: "#ffffff", padding: "8px 10px" }}>
                <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1, color: "#4a4a4a", textTransform: "uppercase" }}>{box.label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: INK, marginTop: 3 }}>{box.value || "-"}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right stub */}
        <div style={{ width: 214, borderLeft: `1px solid ${HAIR}`, padding: "14px 14px 12px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
            <TicketekLogo size={20} variant="color" />
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.6, color: "#234b8d" }}>TICKETEK</span>
          </div>
          <Field label="Section" value={t.section_bay || t.level_stand} valueSize={16} labelSize={7.5} />
          <Field label="Row" value={t.row} valueSize={16} labelSize={7.5} />
          <Field label="Seat" value={t.seat_number} valueSize={16} labelSize={7.5} />
          <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1, color: "#4a4a4a", marginBottom: 10 }}>INC GST</div>
          <div style={{ borderTop: `1px solid ${HAIR}`, paddingTop: 10 }}>
            {[
              ["Trans No.", t.transaction_number],
              ["Purchased", t.purchase_date],
              ["Seller", t.seller_id],
              ["Pax No.", t.pax_number],
            ].map(([label, value]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 8.5, color: "#2b2b2b", marginBottom: 5 }}>
                <span style={{ fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase" }}>{label}</span>
                <span style={{ fontWeight: 600 }}>{value || "-"}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto", fontSize: 7, color: "#6b7785", lineHeight: 1.4 }}>
            Ticketek Pty Ltd ABN 92 010 129 110
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: "14px 22px 0", fontSize: 8.5, color: "#2b2b2b", lineHeight: 1.55 }}>
        <p style={{ margin: 0 }}>
          If you have bought multiple tickets remember to print each of them out separately. Each ezyTicket has a unique bar code
          and only the first copy to be scanned on arrival at the event will allow the ticket holder entry. Additional copies will
          fail the scanning process and entry will be refused.
        </p>
        <p style={{ margin: "6px 0 0" }}>
          Do not buy an ezyTicket except from Ticketek's website, mobile site, call centre or agencies. Treat your ezyTicket like
          cash — lost, stolen or duplicated tickets cannot be replaced.
        </p>
        <div style={{ marginTop: 12, fontSize: 9, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase" }}>
          Terms &amp; Conditions
        </div>
      </div>
    </div>
  );
}