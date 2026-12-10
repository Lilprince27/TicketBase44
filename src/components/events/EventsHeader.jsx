import { useState } from "react";
import { Search, X } from "lucide-react";
import TicketekLogo from "../TicketekLogo";

export const CATEGORIES = [
  { label: "Featured", value: "", segment: false },
  { label: "Sports", value: "Sports", segment: true },
  { label: "Concerts", value: "Music", segment: true },
  { label: "Theatre & Arts", value: "Arts & Theatre", segment: true },
  { label: "Family", value: "Family", segment: true },
  { label: "Comedy", value: "Comedy", segment: false },
];

const TK_NAVY = "#08141f";

export default function EventsHeader({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  recentSearches,
  onClearRecent,
  onOpenAssistant,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <header className="sticky top-0 z-50" style={{ backgroundColor: TK_NAVY, paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center px-4 py-3 gap-3">
        <TicketekLogo size={28} variant="white" className="flex-shrink-0" />
        <div className="flex-1 relative">
          <div className="flex items-center rounded-full bg-white pl-3 pr-1 py-1">
            <Search className="w-[18px] h-[18px] flex-shrink-0" style={{ color: "#6b7280" }} />
            <input
              type="text"
              placeholder="Look up shows by artist, city, or music style"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 200)}
              className="flex-1 bg-transparent border-none outline-none ml-2 py-1.5 text-[13px] font-medium text-gray-900 tk-search-input"
              style={{ color: "#111827" }}
            />
            {searchQuery ? (
              <button
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="flex-shrink-0 p-1.5 rounded-full cursor-pointer"
                style={{ background: "#f1f2f4" }}
              >
                <X className="w-3.5 h-3.5" style={{ color: "#374151" }} />
              </button>
            ) : (
              <button
                onClick={() => setFocused(true)}
                aria-label="Search"
                className="flex-shrink-0 rounded-full cursor-pointer"
                style={{ background: TK_NAVY, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <Search className="w-4 h-4" style={{ color: "#ffffff" }} />
              </button>
            )}
          </div>

          {focused && !searchQuery && recentSearches.length > 0 && (
            <div
              className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-50"
              style={{ background: "#fff", boxShadow: "0 8px 24px rgba(0,0,0,0.18)", border: "1px solid #e5e7eb" }}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-700">Recent searches</span>
                <button onClick={onClearRecent} className="text-xs font-medium text-blue-500 cursor-pointer">
                  Clear all
                </button>
              </div>
              {recentSearches.map((term, i) => (
                <button
                  key={i}
                  onMouseDown={(e) => { e.preventDefault(); onSearchChange(term); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-none"
                >
                  <Search className="w-4 h-4 flex-shrink-0" style={{ color: "#9ca3af" }} />
                  <span className="text-sm text-gray-800 flex-1">{term}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          onClick={onOpenAssistant}
          className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center relative cursor-pointer"
          style={{ background: "conic-gradient(from 180deg, #a855f7, #3b82f6, #eab308, #a855f7)", padding: 2 }}
        >
          <div className="w-full h-full rounded-full flex items-center justify-center overflow-hidden" style={{ background: "#0e0e1a" }}>
            <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
              <rect x="9" y="11" width="18" height="15" rx="7" fill="white" />
              <circle cx="13.5" cy="18" r="3" fill="#0e0e1a" />
              <circle cx="22.5" cy="18" r="3" fill="#0e0e1a" />
              <circle cx="14.5" cy="17" r="1" fill="white" />
              <circle cx="23.5" cy="17" r="1" fill="white" />
              <path d="M14 23 Q18 26.5 22 23" stroke="#0e0e1a" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex px-2 overflow-x-auto tk-tab-row" style={{ scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" }}>
        {CATEGORIES.map((tab, idx) => {
          const isActive = activeTab === idx;
          return (
            <button
              key={tab.label}
              onClick={() => onTabChange(idx)}
              className="tk-tab flex-shrink-0 py-3 px-4 text-[15px] font-semibold bg-transparent border-none cursor-pointer transition-all whitespace-nowrap relative"
              style={{ color: isActive ? "#ffffff" : "rgba(255,255,255,0.72)" }}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t" style={{ backgroundColor: "#ffffff", display: "block" }} />
              )}
            </button>
          );
        })}
      </div>

      <style>{`
        .tk-search-input::placeholder { color: #6b7280; }
        .tk-search-input:focus { outline: none; }
        .tk-tab-row::-webkit-scrollbar { display: none; }
      `}</style>
    </header>
  );
}