import { useState } from "react";
import { Search } from "lucide-react";
import TicketekLogo from "../TicketekLogo";

export const CATEGORIES = [
  { label: "Featured", value: "", segment: false },
  { label: "Sports", value: "Sports", segment: true },
  { label: "Concerts", value: "Music", segment: true },
  { label: "Theatre", value: "Arts & Theatre", segment: true },
  { label: "Family", value: "Family", segment: true },
  { label: "Comedy", value: "Comedy", segment: false },
];

export default function EventsHeader({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  recentSearches,
  onClearRecent,
  onOpenAssistant,
}) {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-50" style={{ backgroundColor: "#051a24", paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center px-4 py-3 gap-3">
        <TicketekLogo size={28} variant="white" className="flex-shrink-0" />
        <div className="flex-1 relative">
          <div
            className="flex items-center rounded-xl px-3 py-2.5"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <Search className="w-5 h-5 flex-shrink-0" style={{ color: "#ffffff" }} />
            <input
              type="text"
              placeholder="What are you looking for?"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              className="flex-1 bg-transparent border-none text-white text-sm font-medium outline-none ml-2.5 search-input"
              style={{ color: "white" }}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="flex-shrink-0 ml-1 p-1 rounded-full"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>

          {/* Recent searches dropdown — appears when search bar is focused and empty */}
          {searchFocused && !searchQuery && recentSearches.length > 0 && (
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="flex-shrink-0"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" strokeLinecap="round"/></svg>
                  <span className="text-sm text-gray-800 flex-1">{term}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2" className="flex-shrink-0"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Alexis AI Avatar */}
        <div
          onClick={onOpenAssistant}
          className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center relative cursor-pointer"
          style={{
            background: "conic-gradient(from 180deg, #a855f7, #3b82f6, #eab308, #a855f7)",
            padding: 2,
            boxShadow: "0 0 10px rgba(168,85,247,0.4)",
          }}
        >
          <div className="w-full h-full rounded-full flex items-center justify-center overflow-hidden" style={{ background: "#0e0e1a" }}>
            <svg viewBox="0 0 36 36" width="30" height="30" fill="none">
              <circle cx="18" cy="18" r="13" fill="#1a1a2e" />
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

      {/* Category tabs — horizontally scrollable */}
      <div
        className="flex px-2 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" }}
      >
        {CATEGORIES.map((tab, idx) => {
          const isActive = activeTab === idx;
          return (
            <button
              key={tab.label}
              onClick={() => onTabChange(idx)}
              className="tk-tabs flex-shrink-0 py-3 px-4 text-base font-semibold bg-transparent border-none cursor-pointer transition-all whitespace-nowrap relative"
              style={{ color: "#ffffff" }}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t" style={{ backgroundColor: "white", display: "block" }} />
              )}
            </button>
          );
        })}
      </div>

      <style>{`
        .search-input::placeholder { color: rgba(255,255,255,0.52); }
        .search-input:focus { outline: none; }
        .tk-tabs::-webkit-scrollbar { display: none; }
      `}</style>
    </header>
  );
}