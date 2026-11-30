import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import FeeTransferPicker from "@/components/account/FeeTransferPicker";
import TransferFeeForm from "@/components/account/TransferFeeForm";

export default function FeeSettingsScreen({ kind, onClose }) {
  const [selection, setSelection] = useState(null);
  const title = kind === "authorization" ? "Authorization Fee" : "Name Change Fee";
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[3000] flex flex-col overflow-y-auto bg-fee text-fee-foreground pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex shrink-0 items-center px-4 py-3">
        <button
          type="button"
          onClick={selection ? () => setSelection(null) : onClose}
          aria-label={selection ? "Back to ticket selection" : "Back to Privacy Policy"}
          className="p-1"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      </header>
      {selection ? (
        <TransferFeeForm
          key={`${kind}:${selection.entity}:${selection.record.id}`}
          selection={selection}
          kind={kind}
          onClose={onClose}
        />
      ) : (
        <FeeTransferPicker title={title} onSelect={setSelection} />
      )}
    </div>
  );
}