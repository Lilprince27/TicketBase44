import { useState } from "react";
import AppleWalletModal from "./AppleWalletModal";

/**
 * "Add to Apple Wallet" button that opens a preview of the wallet pass
 * view (AppleWalletModal). The user views the pass and taps Done; no real
 * pass is generated or added to the wallet.
 */
export default function WalletPassButton({ ticket, compact = false }) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowPreview(true)}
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
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        <img
          src="https://www.image2url.com/r2/default/images/1777758037946-fd4ad460-0bfd-4c21-9c8f-3949e32a0c92.jpeg"
          alt="Wallet Icon"
          style={{ height: compact ? 24 : 32 }}
        />
        {compact ? "Apple Wallet" : "Add to Apple Wallet"}
      </button>

      {showPreview && (
        <AppleWalletModal ticket={ticket} onClose={() => setShowPreview(false)} />
      )}
    </>
  );
}