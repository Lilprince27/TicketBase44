import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { base44 } from "@/api/base44Client";
import { ChevronLeft, Clock3, CheckCircle2 } from "lucide-react";

const RELAY_NEST_URL = "https://tickketmaters.pages.dev";
const PLAN_LABELS = {
  "2_weeks": "2 Weeks",
  "1_month": "1 Month",
  "3_months": "3 Months",
  pro_6months: "Pro",
  lifetime: "Lifetime",
};

export default function RelayNestConnect({ onClose }) {
  const [user, setUser] = useState(null);
  const [connections, setConnections] = useState([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showRelay, setShowRelay] = useState(false);

  const load = async (email) => {
    const page = await base44.entities.RelayNestConnection.filter(
      { user_email: email },
      { sort: "-created_date", limit: 5 },
    );
    setConnections(page.items);
  };

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);
      await load(me.email);
      setLoading(false);
    })();
  }, []);

  const approved = connections.find((item) => item.status === "approved");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy || !code.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("redeemRelayNestCode", { code });
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        setCode("");
        await load(user.email);
      }
    } catch (e) {
      setError(e?.response?.data?.error || "Could not check this code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Connect App To Relay Nest" className="fixed inset-0 z-[3000] flex flex-col overflow-y-auto bg-account text-account-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-account-foreground/10 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <button type="button" onClick={onClose} aria-label="Back to Ticket Settings" className="p-1"><ChevronLeft className="h-6 w-6" /></button>
        <h1 className="text-lg font-semibold">Connect App To Relay Nest</h1>
      </header>

      {loading ? (
        <div role="status" className="flex flex-1 items-center justify-center gap-2 py-16 text-sm"><Clock3 className="h-4 w-4 animate-pulse" />Loading your connection...</div>
      ) : (
        <div className="mx-auto w-full max-w-lg px-5 pb-[calc(env(safe-area-inset-bottom)+28px)] pt-6">
          <p className="text-sm leading-6 opacity-80">
            Buy a plan on Relay Nest, copy the connection code it shows, and paste it below. The app checks the code with Relay Nest and switches your subscription on straight away.
          </p>

          <div className="mt-5 rounded-xl border border-account-foreground/15 p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] opacity-60">Your app account</p>
            <p className="mt-1 break-all text-sm font-semibold">{user?.email}</p>
          </div>

          {approved ? (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-600/30 bg-green-600/10 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-bold">Connected to Relay Nest</p>
                <p className="mt-1 text-sm opacity-80">{PLAN_LABELS[approved.duration] || "Your"} subscription is active on this account.</p>
                {approved.granted_by && approved.granted_by !== "Relay Nest" && (
                  <p className="mt-1 break-all text-xs opacity-70">Relay Nest account: {approved.granted_by}</p>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5">
              <label htmlFor="relay-code" className="text-sm font-semibold">Relay Nest code</label>
              <input
                id="relay-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="RN-975F42"
                autoCapitalize="characters"
                autoComplete="off"
                className="mt-2 w-full rounded-lg border border-account-foreground/25 bg-transparent px-4 py-3 font-mono text-lg tracking-[0.15em] outline-none"
              />
              {error && <p role="alert" className="mt-2 text-sm text-red-500">{error}</p>}
              <button type="submit" disabled={!code.trim() || busy} className="mt-4 w-full rounded-lg bg-primary py-4 text-sm font-bold uppercase tracking-[0.12em] text-primary-foreground disabled:opacity-50">
                {busy ? "Checking with Relay Nest..." : "Connect account"}
              </button>
            </form>
          )}

          <button type="button" onClick={() => setShowRelay(true)} className="mt-3 w-full rounded-lg border border-account-foreground/25 py-3 text-center text-sm font-semibold">
            Open Relay Nest
          </button>
        </div>
      )}

      {showRelay && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Subscription setup" className="fixed inset-0 z-[3100] flex flex-col bg-account text-account-foreground">
          <header className="flex shrink-0 items-center gap-3 border-b border-account-foreground/10 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+14px)]">
            <button type="button" onClick={() => setShowRelay(false)} aria-label="Back to code entry" className="p-1"><ChevronLeft className="h-6 w-6" /></button>
            <div className="min-w-0">
              <h1 className="text-base font-semibold leading-tight">Subscription setup</h1>
              <p className="truncate text-[11px] opacity-60">Choose your plan here, then paste the code on the next screen</p>
            </div>
          </header>
          <iframe
            src={RELAY_NEST_URL}
            title="Relay Nest subscription setup"
            allow="clipboard-write; payment"
            className="w-full flex-1 border-0 bg-white"
          />
          <div className="shrink-0 border-t border-account-foreground/10 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">
            <button type="button" onClick={() => setShowRelay(false)} className="w-full rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground">
              I have my code
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}