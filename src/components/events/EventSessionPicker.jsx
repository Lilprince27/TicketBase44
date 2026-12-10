export default function EventSessionPicker({ sessions, selectedIndex, onSelect }) {
  if (sessions.length <= 1) return null;
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Select Date &amp; Venue ({sessions.length} shows)</p>
      <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
        {sessions.map((session, index) => (
          <button key={session.id} type="button" onClick={() => onSelect(index)}
            className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${index === selectedIndex ? "border-primary bg-secondary" : "border-border bg-account"}`}>
            <div className="font-bold text-account-foreground">{session.date}</div>
            {session.title && <div className="text-muted-foreground mt-0.5">{session.title}</div>}
            <div className="text-muted-foreground mt-0.5">{session.venue}</div>
          </button>
        ))}
      </div>
    </div>
  );
}