import { useState } from "react";
import { ChevronLeft, ChevronRight, Link2 } from "lucide-react";
import RelayNestConnect from "@/components/account/RelayNestConnect";

export default function TicketSettingsScreen({ onClose }) {
  const [showRelayNest, setShowRelayNest] = useState(false);
  if (showRelayNest) return <RelayNestConnect onClose={() => setShowRelayNest(false)} />;
  return (
    <div role="dialog" aria-modal="true" aria-label="Ticket Settings" className="fixed inset-0 z-[3000] flex flex-col overflow-y-auto bg-account text-account-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-account-foreground/10 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <button type="button" onClick={onClose} aria-label="Back to Account" className="p-1"><ChevronLeft className="h-6 w-6" /></button>
        <h1 className="text-lg font-semibold">Ticket Settings</h1>
      </header>
      <div className="pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <button type="button" onClick={() => setShowRelayNest(true)} className="flex w-full items-center justify-between border-b border-account-foreground/10 px-5 py-6 text-left">
          <span className="flex items-center gap-4"><Link2 className="h-6 w-6 opacity-70" />Connect App To Relay Nest</span><ChevronRight className="h-5 w-5 opacity-40" />
        </button>
      </div>
    </div>
  );
}