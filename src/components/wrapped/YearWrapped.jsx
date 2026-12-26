import { useState } from "react";
import { buildWrappedStats } from "./wrappedStats";

const PURPLE = "#a78bfa";
const LIME = "#c6f24e";
const PEACH = "#f9a08b";
const CYAN = "#7fd7e8";
const PINK = "#f0a0c8";

function buildSlides(stats, name) {
  const slides = [
    {
      kind: "intro",
      label: "",
      value: `Your ${stats.year} Wrapped`,
      sub: "Dive into your year in tickets.",
      color: PURPLE,
    },
  ];

  if (stats.total === 0) {
    slides.push({
      kind: "stat",
      label: "Tickets created",
      value: "0",
      sub: "A quiet year. 2027 is yours to take.",
      color: LIME,
    });
  } else {
    slides.push(
      {
        kind: "stat",
        label: "Tickets created",
        value: String(stats.total),
        sub: stats.total >= 10 ? "That's a busy year." : "Every ticket counts.",
        color: LIME,
      },
      {
        kind: "stat",
        label: "Your busiest month",
        value: stats.busiestMonth?.name || "—",
        sub: `${stats.busiestMonth?.count || 0} ticket${stats.busiestMonth?.count === 1 ? "" : "s"} created`,
        color: PEACH,
      },
      {
        kind: "stat",
        label: "Your biggest event",
        value: stats.biggestEvent?.name || "—",
        sub: `${stats.biggestEvent?.count || 0} ticket${stats.biggestEvent?.count === 1 ? "" : "s"}`,
        color: CYAN,
      },
      {
        kind: "stat",
        label: "Your top artist",
        value: stats.topArtist?.name || "—",
        sub: `${stats.topArtist?.count || 0} ticket${stats.topArtist?.count === 1 ? "" : "s"}. Your number one of the year.`,
        color: PINK,
      },
      {
        kind: "stat",
        label: "Your variety",
        value: `${stats.distinctEvents} event${stats.distinctEvents === 1 ? "" : "s"}`,
        sub: stats.topVenues.length
          ? `Across ${stats.distinctVenues} venue${stats.distinctVenues === 1 ? "" : "s"}, including ${stats.topVenues.join(", ")}.`
          : "A whole range of nights out.",
        color: CYAN,
      },
      {
        kind: "stat",
        label: "Your style",
        value: stats.style,
        sub: `${stats.weekendPct}% of your activity was on weekends. Top day: ${stats.topDay?.name || "—"}.`,
        color: PEACH,
      }
    );
  }

  slides.push({
    kind: "final",
    label: "",
    value: `See you in ${stats.year + 1}, ${name}`,
    sub: `${stats.total} ticket${stats.total === 1 ? "" : "s"}. ${stats.distinctEvents} event${stats.distinctEvents === 1 ? "" : "s"}. One big year.`,
    extra: `Wishing you more $$$ in ${stats.year + 1}!`,
    color: LIME,
  });

  return slides;
}

export default function YearWrapped({ tickets, displayName, onClose }) {
  const stats = buildWrappedStats(tickets);
  const name = (displayName || "there").split("@")[0];
  const slides = buildSlides(stats, name);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const slide = slides[index];
  const isLast = index === slides.length - 1;

  const next = () => setIndex((i) => Math.min(i + 1, slides.length - 1));
  const back = () => setIndex((i) => Math.max(i - 1, 0));

  const share = async () => {
    const text = `${stats.total} tickets. ${stats.distinctEvents} events. One big year. My ${stats.year} Wrapped.`;
    if (navigator.share) {
      try { await navigator.share({ title: `${stats.year} Wrapped`, text }); return; } catch (e) { return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { /* clipboard unavailable */ }
  };

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden flex flex-col" style={{ backgroundColor: "#0a0710" }}>
      <style>{`
        @keyframes wrappedFloat {
          0% { transform: translate3d(0,0,0) scale(1); }
          50% { transform: translate3d(6%, -4%, 0) scale(1.15); }
          100% { transform: translate3d(0,0,0) scale(1); }
        }
        @keyframes wrappedFloatAlt {
          0% { transform: translate3d(0,0,0) scale(1.1); }
          50% { transform: translate3d(-7%, 5%, 0) scale(0.95); }
          100% { transform: translate3d(0,0,0) scale(1.1); }
        }
        @keyframes wrappedSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full"
          style={{
            width: "150%", height: "55%", left: "-25%", top: "-12%",
            background: "radial-gradient(circle at 50% 50%, rgba(160,80,255,0.85) 0%, rgba(120,40,220,0.45) 45%, rgba(10,7,16,0) 72%)",
            filter: "blur(28px)",
            animation: "wrappedFloat 14s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: "120%", height: "45%", left: "-10%", bottom: "-18%",
            background: "radial-gradient(circle at 50% 50%, rgba(210,255,80,0.55) 0%, rgba(120,200,60,0.28) 45%, rgba(10,7,16,0) 70%)",
            filter: "blur(34px)",
            animation: "wrappedFloatAlt 18s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: "90%", height: "38%", right: "-25%", top: "32%",
            background: "radial-gradient(circle at 50% 50%, rgba(255,90,190,0.5) 0%, rgba(150,40,140,0.22) 50%, rgba(10,7,16,0) 74%)",
            filter: "blur(40px)",
            animation: "wrappedFloat 22s ease-in-out infinite",
          }}
        />
      </div>

      {/* Progress + close */}
      <div className="relative z-10 px-4 pt-4 flex-shrink-0">
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-full transition-all duration-300"
              style={{ height: 3, backgroundColor: i <= index ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.25)" }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between mt-3">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer text-white text-lg"
            style={{ backgroundColor: "rgba(255,255,255,0.14)" }}
            aria-label="Close"
          >
            ×
          </button>
          <div
            className="px-4 py-1.5 rounded-full text-white text-xs font-semibold"
            style={{ backgroundColor: "rgba(255,255,255,0.14)" }}
          >
            {stats.year} Wrapped
          </div>
        </div>
      </div>

      {/* Slide */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-7">
        {slide.label && (
          <p className="text-white/70 text-base mb-3">{slide.label}</p>
        )}
        <h1
          className="font-extrabold leading-[1.1] break-words"
          style={{
            color: slide.color,
            fontSize: slide.kind === "stat" && slide.value.length <= 3 ? 96 : 34,
            letterSpacing: "-0.02em",
            textShadow: "0 6px 30px rgba(0,0,0,0.45)",
          }}
        >
          {slide.value}
        </h1>
        <p className="text-white text-base mt-4 leading-relaxed max-w-[320px]">{slide.sub}</p>
        {slide.extra && <p className="text-white/80 text-base mt-3">{slide.extra}</p>}
      </div>

      {/* Controls */}
      <div className="relative z-10 px-5 pb-8 flex-shrink-0">
        <button
          onClick={isLast ? share : next}
          className="w-full py-4 rounded-full font-bold text-base border-none cursor-pointer"
          style={{ backgroundColor: "#ffffff", color: "#111111" }}
        >
          {index === 0 ? "Let's go" : isLast ? (copied ? "Copied to clipboard" : "Share my Wrapped") : "Next"}
        </button>
        {index > 0 && (
          <button
            onClick={back}
            className="w-full py-3 mt-1 font-semibold text-sm border-none cursor-pointer bg-transparent text-white"
          >
            Back
          </button>
        )}
      </div>
    </div>
  );
}