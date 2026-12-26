import { Check } from "lucide-react";

export default function SkipGuideConfirm({ dontShowAgain, onToggleDontShow, onBack, onDone }) {
  return (
    <div
      className="w-full max-w-[400px] rounded-2xl px-6 py-8 text-center"
      style={{ backgroundColor: "#1c1c1f", border: "1px solid #333338", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}
    >
      <h2 className="text-white text-xl font-bold">Skip Quick Guide?</h2>
      <p className="text-sm leading-relaxed mt-3" style={{ color: "#d4d4d8" }}>
        You can explore Events, your Ticket Wallet and Create Ticket anytime inside the app.
      </p>

      <button
        onClick={onToggleDontShow}
        className="mx-auto mt-6 flex items-center gap-2.5 border-none bg-transparent cursor-pointer"
      >
        <span
          className="flex items-center justify-center rounded"
          style={{
            width: 20,
            height: 20,
            backgroundColor: dontShowAgain ? "#3b82f6" : "transparent",
            border: `1.5px solid ${dontShowAgain ? "#3b82f6" : "#52525b"}`,
          }}
        >
          {dontShowAgain && <Check size={14} color="#ffffff" strokeWidth={3} />}
        </span>
        <span className="text-sm font-semibold" style={{ color: "#e4e4e7" }}>Don't show again</span>
      </button>

      <div className="flex gap-3 mt-7">
        <button
          onClick={onBack}
          className="flex-1 py-3.5 rounded-xl font-bold text-sm border-none cursor-pointer"
          style={{ backgroundColor: "#2a2a2f", color: "#f4f4f5" }}
        >
          Back
        </button>
        <button
          onClick={onDone}
          className="flex-1 py-3.5 rounded-xl font-bold text-sm border-none cursor-pointer"
          style={{ backgroundColor: "#3b82f6", color: "#ffffff" }}
        >
          Done
        </button>
      </div>
    </div>
  );
}