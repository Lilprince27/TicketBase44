import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const NAVY = "#0a162e";
const BLUE = "#0066ff";

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.25)",
  background: "rgba(255,255,255,0.08)",
  color: "#fff",
  fontSize: 15,
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  color: "rgba(255,255,255,0.6)",
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: 0.8,
  textTransform: "uppercase",
  marginBottom: 6,
};

/**
 * Privacy settings — authorization fee and name change fee.
 * Each opens the navy "AUTHORIZE PROCESSING" screen where the fee amount
 * (and, for authorizations, the recipient email) can be edited and saved.
 */
export default function FeeSettingsPanel() {
  const [settings, setSettings] = useState(null);
  const [open, setOpen] = useState(null); // "authorization" | "name_change"
  const [feeAmount, setFeeAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [lastRecipient, setLastRecipient] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const list = await base44.entities.ShareSettings.list().catch(() => []);
      setSettings(list[0] || { mode: "normal", share_fee: "" });
      // Default the recipient email to the latest transferred ticket
      const page = await base44.entities.TicketTransfer
        .filter({}, { sort: "-created_date", limit: 1 })
        .catch(() => ({ items: [] }));
      const latest = (page.items || [])[0];
      if (latest?.recipient_email) setLastRecipient(latest.recipient_email);
    })();
  }, []);

  if (!settings) return null;

  const openFee = (kind) => {
    setOpen(kind);
    setFeeAmount(kind === "authorization" ? (settings.authorization_fee || "") : (settings.name_change_fee || ""));
    setRecipientEmail(settings.authorization_fee_email || lastRecipient || "");
  };

  const handleAuthorize = async () => {
    setSaving(true);
    const patch = open === "authorization"
      ? { authorization_fee: feeAmount.trim(), authorization_fee_email: recipientEmail.trim() }
      : { name_change_fee: feeAmount.trim() };
    const list = await base44.entities.ShareSettings.list();
    if (list.length > 0) {
      await base44.entities.ShareSettings.update(list[0].id, patch);
    } else {
      await base44.entities.ShareSettings.create({ mode: "normal", share_fee: "", ...patch });
    }
    setSettings((s) => ({ ...s, ...patch }));
    setSaving(false);
    setOpen(null);
  };

  const isAuthorization = open === "authorization";

  return (
    <div className="border border-gray-200 rounded-xl p-4 mb-4">
      <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">Privacy Settings</h3>
      <div className="space-y-2">
        <button
          onClick={() => openFee("authorization")}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 bg-white cursor-pointer"
        >
          <span className="text-sm font-semibold text-gray-800">Authorization Fee</span>
          <span className="text-sm font-bold" style={{ color: "#003057" }}>
            {settings.authorization_fee ? `$${settings.authorization_fee}` : "Not set"}
          </span>
        </button>
        <button
          onClick={() => openFee("name_change")}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 bg-white cursor-pointer"
        >
          <span className="text-sm font-semibold text-gray-800">Name Change Fee</span>
          <span className="text-sm font-bold" style={{ color: "#003057" }}>
            {settings.name_change_fee ? `$${settings.name_change_fee}` : "Not set"}
          </span>
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[3000] flex flex-col"
          style={{
            backgroundColor: NAVY,
            paddingTop: "env(safe-area-inset-top)",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          }}
        >
          <div style={{ padding: "12px 16px" }}>
            <button onClick={() => setOpen(null)} aria-label="Back" style={{ background: "none", border: "none", padding: 4, cursor: "pointer" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "4px 28px 0", textAlign: "center" }}>
            <h2 style={{ color: "#fff", fontSize: 15, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", margin: "8px 0 34px" }}>
              {isAuthorization ? "Authorize Processing" : "Name Change Processing"}
            </h2>

            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: 15, lineHeight: 1.6, margin: 0 }}>
              {isAuthorization
                ? `Do you want to authorize the processing for this ticket to the email below for a fee of $ ${feeAmount || "0.00"} ?`
                : `Do you want to authorize the name change for this ticket for a fee of $ ${feeAmount || "0.00"} ?`}
            </p>

            {isAuthorization && (
              <p style={{ color: "#fff", fontSize: 16, fontWeight: 700, margin: "22px 0" }}>
                {recipientEmail || "recipient@email.com"}
              </p>
            )}

            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: 15, lineHeight: 1.6, margin: isAuthorization ? 0 : "22px 0 0" }}>
              {isAuthorization
                ? "The tickets will be permanently transferred and available in the recipient's account"
                : "The ticket holder name will be permanently changed and available in the recipient's account"}
            </p>

            <div style={{ marginTop: "auto", paddingBottom: 30, display: "flex", flexDirection: "column", gap: 14, textAlign: "left" }}>
              <div>
                <span style={labelStyle}>Fee amount</span>
                <input
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  inputMode="decimal"
                  placeholder="155.30"
                  style={inputStyle}
                />
              </div>

              {isAuthorization && (
                <div>
                  <span style={labelStyle}>Recipient email</span>
                  <input
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    type="email"
                    placeholder="recipient@email.com"
                    style={inputStyle}
                  />
                </div>
              )}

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
                {saving ? "AUTHORIZING…" : "AUTHORIZE"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}