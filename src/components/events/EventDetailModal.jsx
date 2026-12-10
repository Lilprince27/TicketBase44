import { useState, useMemo } from "react";
import { toEventCard, upcomingSessions } from "@/components/events/eventCatalogue";
import EventSessionPicker from "@/components/events/EventSessionPicker";

export default function EventDetailModal({ event, onClose, onCustomize }) {
  const tourDates = useMemo(() => upcomingSessions(event.raw || {}).map((session, index) =>
    toEventCard({ ...event.raw, end_date: "", event_time: "", ...session, sessions: [], id: `${event.id}-${index}` })
  ), [event]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeOption = tourDates[selectedIdx] || null;

  const selected = activeOption || event;
  const displayDate = selected.date || "";
  const displayVenue = selected.venue || "";

  const handleYes = () => {
    const params = new URLSearchParams({
      event_name: selected.title || "",
      event_date: displayDate,
      venue_name: displayVenue,
    });
    if (selected.raw?.presenter) params.set("presenter", selected.raw.presenter);
    const img = selected.image;
    if (img) params.set("event_image_url", img);
    onCustomize(event, params.toString());
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={onClose}>
      <div
        className="bg-white w-full rounded-t-2xl overflow-hidden"
        style={{ maxWidth: 500, maxHeight: "88vh", display: "flex", flexDirection: "column" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Event image */}
        {event.image && (
          <div className="w-full h-[180px] overflow-hidden flex-shrink-0">
            <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="px-6 py-5 overflow-y-auto">
          {event.subtitle && <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">{event.subtitle}</p>}
          <h2 className="text-lg font-bold text-gray-900 mb-1">{selected.title}</h2>
          {displayDate && <p className="text-sm font-medium text-gray-700 mb-0.5">{displayDate}</p>}
          {displayVenue && <p className="text-sm text-gray-500 mb-4">{displayVenue}</p>}

          <EventSessionPicker sessions={tourDates} selectedIndex={selectedIdx} onSelect={setSelectedIdx} />

          <p className="text-base font-semibold text-gray-800 mb-4">Do you want to customize this ticket?</p>

          <div className="flex gap-3" style={{ marginBottom: "calc(24px + env(safe-area-inset-bottom))" }}>
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl border-2 border-gray-200 text-gray-700 font-bold text-sm cursor-pointer bg-white"
            >
              No, cancel
            </button>
            <button
              onClick={handleYes}
              className="flex-1 py-3.5 rounded-xl text-white font-bold text-sm cursor-pointer border-none"
              style={{ backgroundColor: "#003057" }}
            >
              Yes, customize
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}