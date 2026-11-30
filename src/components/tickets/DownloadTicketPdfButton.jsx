import { useEffect, useRef, useState } from "react";
import EzyTicketSheet from "./EzyTicketSheet";
import TicketPdfPreview from "./TicketPdfPreview";
import { buildEzyTicketPdf } from "@/lib/ezyTicketPdf";
import { loadEzyTicketAssets } from "@/lib/ticketPdfAssets";

/**
 * "Download PDF" button: builds the Ticketek ezyTicket PDF, then opens a
 * full-screen preview where the recipient can review it and save it.
 */
export default function DownloadTicketPdfButton({ ticket }) {
  const sheetRef = useRef(null);
  const assetsRef = useRef(null);
  const [assets, setAssets] = useState({ image: "", qr: "" });
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Pre-load the event picture and scannable code so they are painted in the PDF
  useEffect(() => {
    let alive = true;
    assetsRef.current = null;
    loadEzyTicketAssets(ticket).then((loaded) => {
      if (!alive) return;
      assetsRef.current = loaded;
      setAssets(loaded);
    });
    return () => {
      alive = false;
    };
  }, [ticket?.event_image, ticket?.serial_number]);

  const handleOpenPreview = async () => {
    if (busy || !sheetRef.current) return;
    setBusy(true);
    setError("");
    try {
      if (!assetsRef.current) {
        const loaded = await loadEzyTicketAssets(ticket);
        assetsRef.current = loaded;
        setAssets(loaded);
        await new Promise((r) => setTimeout(r, 250));
      }
      const built = await buildEzyTicketPdf(sheetRef.current, ticket);
      setPreview(built);
    } catch (e) {
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {preview && (
        <TicketPdfPreview
          imageUrl={preview.imageUrl}
          blob={preview.blob}
          name={preview.name}
          onClose={() => setPreview(null)}
        />
      )}

      <button
        onClick={handleOpenPreview}
        disabled={busy}
        style={{
          backgroundColor: "#ffffff",
          color: "#000000",
          width: "100%",
          border: "1.5px solid #000000",
          padding: "8px",
          fontSize: 16,
          borderRadius: 6,
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          cursor: busy ? "default" : "pointer",
          whiteSpace: "nowrap",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="12" x2="12" y2="17" />
          <polyline points="9.5 14.5 12 17 14.5 14.5" />
        </svg>
        {busy ? "Preparing…" : "Download PDF"}
      </button>
      {error && <div style={{ fontSize: 11, color: "#b91c1c", marginTop: 6, textAlign: "center" }}>{error}</div>}

      {/* Off-screen A4 sheet used for the PDF */}
      <div style={{ position: "fixed", left: -9999, top: 0, width: 794, zIndex: -1, pointerEvents: "none" }} aria-hidden="true">
        <div ref={sheetRef}>
          <EzyTicketSheet ticket={ticket} imageSrc={assets.image} qrSrc={assets.qr} />
        </div>
      </div>
    </>
  );
}