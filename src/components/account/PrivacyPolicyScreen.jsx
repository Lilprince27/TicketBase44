import { useState } from "react";
import { ChevronLeft, ChevronRight, CircleDollarSign, UserRound } from "lucide-react";
import FeeSettingsScreen from "@/components/account/FeeSettingsScreen";

export default function PrivacyPolicyScreen({ onClose }) {
  const [kind, setKind] = useState(null);
  if (kind) return <FeeSettingsScreen key={kind} kind={kind} onClose={() => setKind(null)} />;
  return (
    <div role="dialog" aria-modal="true" aria-label="Privacy Policy" className="fixed inset-0 z-[3000] flex flex-col overflow-y-auto bg-account text-account-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-account-foreground/10 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <button type="button" onClick={onClose} aria-label="Back to Account" className="p-1"><ChevronLeft className="h-6 w-6" /></button>
        <h1 className="text-lg font-semibold">Privacy Policy</h1>
      </header>
      <div className="pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <button type="button" onClick={() => setKind("authorization")} className="flex w-full items-center justify-between border-b border-account-foreground/10 px-5 py-6 text-left">
          <span className="flex items-center gap-4"><CircleDollarSign className="h-6 w-6 opacity-70" />Authorization Fee</span><ChevronRight className="h-5 w-5 opacity-40" />
        </button>
        <button type="button" onClick={() => setKind("name_change")} className="flex w-full items-center justify-between border-b border-account-foreground/10 px-5 py-6 text-left">
          <span className="flex items-center gap-4"><UserRound className="h-6 w-6 opacity-70" />Name Change Fee</span><ChevronRight className="h-5 w-5 opacity-40" />
        </button>
      </div>
    </div>
  );
}