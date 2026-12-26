import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function QuickGuideCard({ step, index, total, onNext, onBack, onSkip, isLast }) {
  const Icon = step.icon;

  return (
    <div
      className="w-full max-w-[400px] rounded-2xl overflow-hidden"
      style={{ backgroundColor: "#1c1c1f", border: "1px solid #333338", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}
    >
      <div className="flex items-center justify-between px-6 pt-5 pb-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "#a1a1aa" }}>
          Quick Guide · {index + 1} / {total}
        </span>
        <button
          onClick={onSkip}
          className="text-sm font-semibold border-none bg-transparent cursor-pointer"
          style={{ color: "#a1a1aa" }}
        >
          Skip
        </button>
      </div>

      <div className="px-6 text-center">
        <div
          className="mx-auto flex items-center justify-center"
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            backgroundColor: step.tint,
            border: `1px solid ${step.border}`,
          }}
        >
          <Icon size={32} strokeWidth={1.8} style={{ color: step.accent }} />
        </div>

        <h2 className="text-white text-xl font-bold mt-4">{step.title}</h2>
        <p className="text-sm font-semibold mt-1.5" style={{ color: step.accent }}>{step.subtitle}</p>
        <p className="text-sm leading-relaxed mt-3" style={{ color: "#d4d4d8" }}>{step.body}</p>

        <div
          className="mt-4 flex items-start gap-2 text-left px-4 py-3 rounded-xl"
          style={{ backgroundColor: "#232327", border: "1px solid #333338" }}
        >
          <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" style={{ color: step.accent }} />
          <span className="text-[13px] leading-snug" style={{ color: "#a1a1aa" }}>{step.note}</span>
        </div>

        <div className="flex items-center justify-center gap-2 py-4">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all duration-200"
              style={{
                width: i === index ? 18 : 6,
                height: 6,
                backgroundColor: i === index ? "#3b82f6" : "#3f3f46",
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 px-5 py-4" style={{ borderTop: "1px solid #2c2c31" }}>
        {index > 0 && (
          <button
            onClick={onBack}
            className="px-6 py-3.5 rounded-xl font-bold text-sm border-none cursor-pointer"
            style={{ backgroundColor: "#2a2a2f", color: "#f4f4f5" }}
          >
            Back
          </button>
        )}
        <button
          onClick={onNext}
          className="flex-1 py-3.5 rounded-xl font-bold text-sm border-none cursor-pointer flex items-center justify-center gap-2"
          style={{ backgroundColor: "#3b82f6", color: "#ffffff" }}
        >
          {isLast ? "Done" : "Next"}
          {!isLast && <ArrowRight size={16} />}
        </button>
      </div>
    </div>
  );
}