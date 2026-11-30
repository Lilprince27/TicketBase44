import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const NAVY = "#0a1220";
const BLUE = "#0066ff";

/**
 * Privacy settings screen — authorization fee / name change fee.
 * The fee is edited by tapping the amount inside the sentence, and the
 * recipient email comes straight from the last ticket that was transferred.
 */
export default function FeeSettingsScreen({ kind, onClose }) {
  const isAuthorization = kind === "authorization";
  const field = isAuthorization ? "authorization_fee" : "name_change_fee";
  const [amount, setAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me().catch(() => null);
      if (!me) return;
      const profiles = await base44.entities.UserProfile.filter({ user_email: me.email }).catch(() => []);
      const profile = profiles[0];
      if (profile?.[field]) setAmount(profile[field]);
      // Recipient of the most recent transfer — filled in automatically
      const page = await base44.entities.TicketTransfer
        .filter({ sender_email: me.email }, { sort: "-created_date", limit: 1 })
        .catch(() => ({ items: [] }));
      const latest = (page.items || [])[0];
      setRecipientEmail(latest?.recipient_email || profile?.authorization_fee_email || "");
    })();
  }, [field]);

  const handleAuthorize = async () => {
    if (saving) return;
    setSaving(true);
    const me = await base44.auth.me();
    const profiles = await base44.entities.UserProfile.filter({ user_email: me.email });
    if (profiles[0]) {
      await base44.entities.UserProfile.update(profiles[0].id, { [field]: amount.trim() });
    }
    setSaving(false);
    setSaved(true);
    setTimeout(onClose, 800);
  };

  const amountWidth = `${Math.max(3, (amount || "0.00").length + 1)}ch`;

  return (
    <div
      className="fixed inset-0 z-[3000] flex flex-col"
      style={{
        backgroundColor: NAVY,
        paddingTop: "env(safe-area-inset-top)",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <div style={{ padding: "12px 16px" }}>
        <button onClick={onClose} aria-label="Back" style={{ background: "none", border: "none", padding: 4, cursor: "pointer" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "4px 28px 0", textAlign: "center" }}>
        <h2 style={{ color: "#fff", fontSize: 15, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", margin: "8px 0 34px" }}>
          {isAuthorization ? "Authorize Processing" : "Name Change Processing"}
        </h2>

        <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          {isAuthorization
            ? "Do you want to authorize the processing for this ticket to the email below for a fee of $"
            : "Do you want to authorize the name change for this ticket for a fee of $"}{" "}
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onClick={(e) => e.currentTarget.select()}
            inputMode="decimal"
            placeholder="0.00"
            aria-label="Fee amount"
            style={{
              width: amountWidth,
              border: "none",
              borderBottom: "1px dashed rgba(255,255,255,0.55)",
              background: "transparent",
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              textAlign: "center",
              padding: "0 2px 2px",
              outline: "none",
              fontFamily: "inherit",
            }}
          />{" "}
          ?
        </p>

        {isAuthorization && (
          <p style={{ color: "#fff", fontSize: 16, fontWeight: 700, margin: "22px 0" }}>
            {recipientEmail || "No transferred ticket yet"}
          </p>
        )}

        <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 15, lineHeight: 1.7, margin: isAuthorization ? 0 : "22px 0 0" }}>
          {isAuthorization
            ? "The tickets will be permanently transferred and available in the recipient's account"
            : "The ticket holder name will be permanently changed and available in the recipient's account"}
        </p>

        <div style={{ marginTop: "auto", paddingBottom: 30 }}>
          <button
            onClick={handleAuthorize}
            disabled={saving}
            style={{
              width: "100%",
              padding: "16px 0",
              borderRadius: 10,
              border: "none",
              background: BLUE,
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 1,
              cursor: saving ? "default" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saved ? "AUTHORIZED" : saving ? "AUTHORIZING…" : "AUTHORIZE"}
          </button>
        </div>
      </div>
    </div>
  );
}