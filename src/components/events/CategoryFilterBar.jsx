// Category chips for the homepage. Each chip maps onto the header tab index, so
// the bar and the header tabs always show the same selection.
export const CATEGORY_FILTERS = [
  { label: "All events", tab: 0 },
  { label: "Music", tab: 2 },
  { label: "Theatre", tab: 3 },
  { label: "Sports", tab: 1 },
  { label: "Comedy", tab: 5 },
  { label: "Family", tab: 4 },
];

export default function CategoryFilterBar({ activeTab, onTabChange }) {
  return (
    <div style={{ backgroundColor: "#0b2231" }}>
      <div
        className="cat-filter-scroll flex gap-2 px-3 py-2.5 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" }}
      >
        {CATEGORY_FILTERS.map((filter) => {
          const isActive = activeTab === filter.tab;
          return (
            <button
              key={filter.label}
              onClick={() => onTabChange(filter.tab)}
              className="flex-shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
              style={
                isActive
                  ? { backgroundColor: "#EFC44B", color: "#051a24", border: "1px solid #EFC44B" }
                  : {
                      backgroundColor: "rgba(255,255,255,0.08)",
                      color: "rgba(255,255,255,0.85)",
                      border: "1px solid rgba(255,255,255,0.14)",
                    }
              }
            >
              {filter.label}
            </button>
          );
        })}
      </div>
      <style>{`
        .cat-filter-scroll::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}