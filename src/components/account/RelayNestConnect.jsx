import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronLeft, Clock3, CheckCircle2, ShieldCheck, KeyRound, Check } from "lucide-react";
import { RELAY_NEST_PLANS, planLabel } from "./relayNestPlans";

const STEPS = ["Plan", "Code", "Active"];

function formatEnd(result) {
  if (!result?.end_date) return "";
  if (result.duration === "lifetime") return "Never expires";
  const date = new Date(result.end_date);
  if (Number.isNaN(date.getTime())) return "";
  return `Active until ${date.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}`;
}

export default function RelayNestConnect({ onClose }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState("plan");
  const [plan, setPlan] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const loadConnection = async (email) => {
    const page = await base44.entities.RelayNestConnection.filter(
      { user_email: email },
      { sort: "-created_date", limit: 5 },
    );
    return page.items.find((item) => item.status === "approved") || null;
  };

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);
      const approved = await loadConnection(me.email);
      if (approved) {
        setResult(approved);
        setStep("done");
      }
      setLoading(false);
    })();
  }, []);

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
        setResult({
          duration: res.data?.duration || plan,
          end_date: res.data?.end_date,
          granted_by: res.data?.relay_nest_account,
        });
        setCode("");
        setStep("done");
      }
    } catch (e) {
      setError(e?.response?.data?.error || "Could not check this code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const goBack = () => {
    if (step === "code") {
      setStep("plan");
      setError("");
      return;
    }
    onClose();
  };

  const stepIndex = step === "plan" ? 0 : step === "code" ? 1 : 2;

  return (
    <div role="dialog" aria-modal="true" aria-label="Subscription setup" className="fixed inset-0 z-[3000] flex flex-col overflow-y-auto bg-account text-account-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-account-foreground/10 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+16px)]">
        <button type="button" onClick={goBack} aria-label={step === "code" ? "Back to plan choice" : "Back to Ticket Settings"} className="p-1"><ChevronLeft className="h-6 w-6" /></button>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold leading-tight">Subscription setup</h1>
          <p className="truncate text-[11px] opacity-60">Everything happens here in the app</p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-lg px-5 pb-[calc(env(safe-area-inset-bottom)+28px)] pt-5">
        <div className="flex items-center gap-2">
          {STEPS.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${index <= stepIndex ? "bg-primary text-primary-foreground" : "bg-account-foreground/10"}`}>
                {index < stepIndex ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.1em] ${index <= stepIndex ? "" : "opacity-40"}`}>{label}</span>
            </div>
          ))}
        </div>

        {loading ? (
          <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm"><Clock3 className="h-4 w-4 animate-pulse" />Loading your subscription...</div>
        ) : step === "done" ? (
          <div className="mt-6">
            <div className="flex items-start gap-3 rounded-xl border border-green-600/30 bg-green-600/10 p-4">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-green-600" />
              <div>
                <p className="text-base font-bold">Subscription active</p>
                <p className="mt-1 text-sm opacity-80">{planLabel(result?.duration)} plan is on for this account.</p>
                {formatEnd(result) && <p className="mt-1 text-sm opacity-80">{formatEnd(result)}</p>}
              </div>
            </div>
            <button type="button" onClick={onClose} className="mt-5 w-full rounded-lg bg-primary py-4 text-sm font-bold uppercase tracking-[0.12em] text-primary-foreground">
              Done
            </button>
          </div>
        ) : step === "plan" ? (
          <>
            <div className="mt-5 rounded-xl border border-account-foreground/15 p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] opacity-60">Your app account</p>
              <p className="mt-1 break-all text-sm font-semibold">{user?.email}</p>
            </div>

            <p className="mt-6 text-sm font-semibold">1. Choose your plan</p>
            <div className="mt-3 space-y-2">
              {RELAY_NEST_PLANS.map((option) => {
                const active = plan === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setPlan(option.key)}
                    aria-pressed={active}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left ${active ? "border-primary bg-primary/5" : "border-account-foreground/15"}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className="block text-xs opacity-60">{option.blurb}</span>
                    </span>
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-primary bg-primary text-primary-foreground" : "border-account-foreground/30"}`}>
                      {active && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!plan}
              onClick={() => setStep("code")}
              className="mt-5 w-full rounded-lg bg-primary py-4 text-sm font-bold uppercase tracking-[0.12em] text-primary-foreground disabled:opacity-40"
            >
              Continue
            </button>
            <p className="mt-3 text-xs leading-5 opacity-60">Your plan starts as soon as you enter the connection code Relay Nest gives you for it.</p>
          </>
        ) : (
          <>
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-account-foreground/15 p-4">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] opacity-60">Selected plan</p>
                <p className="mt-1 text-sm font-semibold">{planLabel(plan)}</p>
              </div>
              <button type="button" onClick={() => setStep("plan")} className="text-xs font-semibold underline">Change</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6">
              <p className="flex items-center gap-2 text-sm font-semibold"><KeyRound className="h-4 w-4" />2. Enter your connection code</p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="RN-975F42"
                autoCapitalize="characters"
                autoComplete="off"
                aria-label="Relay Nest code"
                className="mt-3 w-full rounded-lg border border-account-foreground/25 bg-transparent px-4 py-3 font-mono text-lg tracking-[0.15em] outline-none"
              />
              {error && <p role="alert" className="mt-2 text-sm text-red-500">{error}</p>}
              <button type="submit" disabled={!code.trim() || busy} className="mt-4 w-full rounded-lg bg-primary py-4 text-sm font-bold uppercase tracking-[0.12em] text-primary-foreground disabled:opacity-40">
                {busy ? "Activating your plan..." : "Activate plan"}
              </button>
              <p className="mt-4 flex items-start gap-2 text-xs leading-5 opacity-60">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                We check the code with Relay Nest and switch your subscription on right here, so you never leave the app.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}