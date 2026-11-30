import { useState } from "react";
import { savePdfToPhone } from "@/lib/ezyTicketPdf";

const TK_NAVY = "#001f2d";
const TK_GREEN = "#4e783e";

/**
 * Full-screen preview of the generated ezyTicket PDF.
 * The recipient sees the whole ticket first, then chooses to save it.
 */
export default function TicketPdfPreview({ imageUrl, blob, name, onClose }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const handleSave = async () => {
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const result = await savePdfToPhone(blob, name);
      if (result === "shared") setNote("Ticket saved to your phone.");
      else if (result === "downloaded") setNote("Ticket downloaded to your phone.");
    } catch (e) {
      setNote("Could not save the ticket. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#4a4a4a", display: "flex", flexDirection: "column", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: TK_NAVY, paddingTop: "env(safe-area-inset-top)", flexShrink: 0 }}>
        <div style={{ height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" }}>
          <span style={{ color: "#ffffff", fontSize: 16, fontWeight: 700 }}>ezyTicket preview</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            style={{ background: "none", border: "none", padding: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Ticket page */}
      <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch", padding: "16px 12px 24px" }}>
        <img
          src={imageUrl}
          alt="ezyTicket"
          style={{ display: "block", width: "100%", maxWidth: 620, margin: "0 auto", background: "#ffffff", boxShadow: "0 6px 22px rgba(0,0,0,0.35)" }}
        />
      </div>

      {/* Save action */}
      <div style={{ flexShrink: 0, background: "#ffffff", borderTop: "1px solid #e2e2e2", padding: "12px 16px calc(14px + env(safe-area-inset-bottom))" }}>
        {note && (
          <div style={{ fontSize: 12.5, color: note.startsWith("Could not") ? "#b91c1c" : TK_GREEN, textAlign: "center", marginBottom: 8, fontWeight: 600 }}>
            {note}
          </div>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          style={{
            width: "100%",
            padding: "15px 0",
            borderRadius: 8,
            border: "none",
            background: busy ? "#7d9a72" : TK_GREEN,
            color: "#ffffff",
            fontSize: 16,
            fontWeight: 700,
            cursor: busy ? "default" : "pointer",
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {busy ? "Saving…" : "Save to phone"}
        </button>
      </div>
    </div>
  );
}