import { useState } from "react";
import { base44 } from "@/api/base44Client";

/**
 * "Add to Apple Wallet" — issues a real Passmint pass for this ticket and opens
 * the pass link so the holder can add it to Apple Wallet. The backend reuses the
 * pass already stored on the ticket, so repeated taps never create duplicates.
 */
export default function WalletPassButton({ ticket, ticketId, shareToken, transferToken, compact = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const addToWallet = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("generateAppleWalletPass", {
        ...(ticketId ? { ticket_id: ticketId } : {}),
        ...(shareToken ? { share_token: shareToken } : {}),
        ...(transferToken ? { transfer_token: transferToken } : {}),
      });
      const url = res.data?.url;
      if (!url) throw new Error(res.data?.error || "Apple Wallet pass could not be created.");
      window.location.href = url;
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Apple Wallet pass could not be created. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        onClick={addToWallet}
        disabled={busy}
        style={{
          backgroundColor: "black",
          color: "white",
          width: "100%",
          border: "none",
          padding: "8px",
          fontSize: compact ? 13.5 : 16,
          borderRadius: 6,
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: compact ? 6 : 8,
          cursor: busy ? "default" : "pointer",
          opacity: busy ? 0.7 : 1,
          whiteSpace: "nowrap",
        }}
      >
        <img
          src="https://www.image2url.com/r2/default/images/1777758037946-fd4ad460-0bfd-4c21-9c8f-3949e32a0c92.jpeg"
          alt="Wallet Icon"
          style={{ height: compact ? 24 : 32 }}
        />
        {busy ? "Preparing pass…" : compact ? "Apple Wallet" : "Add to Apple Wallet"}
      </button>
      {error && <p style={{ margin: "6px 0 0", fontSize: 12, color: "#b91c1c", textAlign: "center" }}>{error}</p>}
    </div>
  );
}