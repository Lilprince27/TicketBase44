import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import EventDetailModal from "../components/events/EventDetailModal";
import EventHeroCarousel from "../components/events/EventHeroCarousel";
import EventHorizontalScroll from "../components/events/EventHorizontalScroll";
import EventListItem from "../components/events/EventListItem";
import EventsHeader, { CATEGORIES } from "../components/events/EventsHeader";
import CategoryFilterBar from "../components/events/CategoryFilterBar";
import { getLocalOverride } from "../components/events/localEventOverrides";
import StellaChat from "../components/stella/StellaChat";
import PullToRefresh from "../components/PullToRefresh";
import { getEventCountry } from "@/lib/countryPreference";
import { getRecentSearches, addRecentSearch } from "@/lib/recentSearches";
import { fetchFeedPage } from "@/lib/eventFeed";

const PAGE_SIZE = 20;
const SECTION_SIZE = 12;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toCard = (e) => ({
  id: e.id,
  title: e.title,
  subtitle: e.subtitle || "",
  image: e.image_url,
  venue: e.city ? `${e.venue_name}, ${e.city}` : e.venue_name,
  date: e.date_label || "",
  rawDate: e.event_date || "",
  category: e.category || "",
  description: "",
  raw: { id: e.id },
});

export default function EventsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [showStella, setShowStella] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventCountry, setEventCountry] = useState("both");
  const [recentSearches, setRecentSearches] = useState([]);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [sections, setSections] = useState({
    auFeatured: [], auTrending: [], auWaitlists: [],
    nzFeatured: [], nzTrending: [], nzWaitlists: [],
  });
  const [loaderEl, setLoaderEl] = useState(null);

  const fetchEvents = useCallback(async (query, category, nextCursor, replace) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    const filter = {};
    if (category.value) filter.category = category.value;
    if (query.trim()) filter.search_text = { $regex: escapeRegex(query.trim().toLowerCase()) };

    const page = await base44.entities.Event.filter(filter, {
      sort: "event_date",
      limit: PAGE_SIZE,
      ...(nextCursor ? { cursor: nextCursor } : {}),
    });

    const mapped = (page.items || []).map(toCard);
    const overrideCards = replace && query.trim()
      ? (getLocalOverride(query.trim()) || []).map((le) => ({
          id: le.id,
          title: le.title,
          subtitle: le.subtitle || "",
          date: le.date || "",
          rawDate: le.date || "",
          venue: le.venue ? `${le.venue}${le.city ? `, ${le.city}` : ""}` : "",
          image: le.image,
          category: "Music",
          description: "",
          raw: le,
        }))
      : [];

    if (replace) setEvents([...overrideCards, ...mapped]);
    else setEvents((prev) => [...prev, ...mapped]);

    setCursor(page.next_cursor || null);
    setHasMore(!!page.has_more);
    setLoading(false);
    setLoadingMore(false);
  }, []);

  const feedCursorRef = useRef(null);
  const loadFeed = useCallback(async (replace) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);
    const { items, cursors, hasMore: more } = await fetchFeedPage(replace ? [] : feedCursorRef.current || []);
    const cards = items.map(toCard);
    setEvents((prev) => (replace ? cards : [...prev, ...cards]));
    feedCursorRef.current = cursors;
    setHasMore(more);
    setLoading(false);
    setLoadingMore(false);
  }, []);

  const loadSections = useCallback(async () => {
    setSectionsLoading(true);
    // Each row lands on screen the moment its own query returns, instead of
    // waiting for all six to finish before anything is shown.
    const grab = async (flag, country, key) => {
      const page = await base44.entities.Event.filter({ [flag]: true, country }, { sort: "event_date", limit: SECTION_SIZE * 4 });
      // One card per event, even when the catalogue holds repeat entries.
      const seen = new Set();
      const cards = [];
      for (const item of page.items || []) {
        const k = `${item.title}|${item.event_date}`;
        if (seen.has(k)) continue;
        seen.add(k);
        cards.push(toCard(item));
        if (cards.length === SECTION_SIZE) break;
      }
      setSections((prev) => ({ ...prev, [key]: cards }));
    };
    await Promise.all([
      grab("is_featured", "AU", "auFeatured"),
      grab("is_trending", "AU", "auTrending"),
      grab("is_waitlist", "AU", "auWaitlists"),
      grab("is_featured", "NZ", "nzFeatured"),
      grab("is_trending", "NZ", "nzTrending"),
      grab("is_waitlist", "NZ", "nzWaitlists"),
    ]);
    setSectionsLoading(false);
  }, []);

  useEffect(() => {
    setEventCountry(getEventCountry());
    setRecentSearches(getRecentSearches());
    loadSections();
  }, [loadSections]);

  // Search box and category tabs share one debounced query
  useEffect(() => {
    const delay = searchQuery.trim() ? 500 : 0;
    const timer = setTimeout(() => {
      setCursor(null);
      if (searchQuery.trim() || activeTab !== 0) {
        fetchEvents(searchQuery, CATEGORIES[activeTab], null, true);
      } else {
        loadFeed(true);
      }
      if (searchQuery.trim().length >= 2) {
        addRecentSearch(searchQuery.trim());
        setRecentSearches(getRecentSearches());
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, fetchEvents, loadFeed]);

  const handlePullRefresh = useCallback(async () => {
    await Promise.all([
      searchQuery.trim() || activeTab !== 0
        ? fetchEvents(searchQuery, CATEGORIES[activeTab], null, true)
        : loadFeed(true),
      loadSections(),
    ]);
  }, [fetchEvents, loadFeed, loadSections, searchQuery, activeTab]);

  const stateRef = useRef({});
  stateRef.current = {
    hasMore, loadingMore, loading, cursor, searchQuery, activeTab,
    feedMode: !searchQuery.trim() && activeTab === 0,
  };

  useEffect(() => {
    if (!loaderEl) return;
    const obs = new IntersectionObserver((entries) => {
      const s = stateRef.current;
      if (entries[0].isIntersecting && s.hasMore && !s.loadingMore && !s.loading) {
        if (s.feedMode) loadFeed(false);
        else fetchEvents(s.searchQuery, CATEGORIES[s.activeTab], s.cursor, false);
      }
    }, { threshold: 0.1 });
    obs.observe(loaderEl);
    return () => obs.disconnect();
  }, [loaderEl, fetchEvents, loadFeed]);

  const isFeaturedMode = !searchQuery.trim() && activeTab === 0;
  const showAU = eventCountry === "both" || eventCountry === "AU";
  const showNZ = eventCountry === "both" || eventCountry === "NZ";

  const renderList = () => (
    <>
      {events.map((event) => (
        <EventListItem key={event.id} event={event} onClick={setSelectedEvent} />
      ))}
      <div ref={setLoaderEl} className="flex justify-center py-6">
        {loadingMore && <div className="w-6 h-6 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />}
      </div>
    </>
  );

  return (
    <PullToRefresh onRefresh={handlePullRefresh}>
      <div style={{ background: "white" }}>
        <EventsHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          recentSearches={recentSearches}
          onClearRecent={() => { localStorage.removeItem("tk_recent_searches"); setRecentSearches([]); }}
          onOpenAssistant={() => setShowStella(true)}
        />

        <CategoryFilterBar activeTab={activeTab} onTabChange={setActiveTab} />

        <div style={{ paddingBottom: "calc(140px + env(safe-area-inset-bottom))" }}>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            </div>
          ) : isFeaturedMode ? (
            <>
              {sectionsLoading && sections.auFeatured.length === 0 && sections.nzFeatured.length === 0 && (
                <div className="flex items-center justify-center py-16">
                  <div className="w-7 h-7 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
                </div>
              )}
              {showAU && (
                <>
                  <EventHeroCarousel events={sections.auFeatured.slice(0, 7)} onSelect={setSelectedEvent} />
                  <EventHorizontalScroll title="Featured" events={sections.auFeatured} onSelect={setSelectedEvent} />
                  <EventHorizontalScroll title="Trending now" events={sections.auTrending} onSelect={setSelectedEvent} />
                  <EventHorizontalScroll title="Waitlists" events={sections.auWaitlists} onSelect={setSelectedEvent} />
                </>
              )}

              {showNZ && (
                <>
                  {eventCountry === "NZ" && (
                    <EventHeroCarousel events={sections.nzFeatured.slice(0, 7)} onSelect={setSelectedEvent} />
                  )}
                  {eventCountry === "both" && (
                    <div className="px-4 pt-6 pb-2">
                      <h2 className="text-lg font-bold text-gray-900">New Zealand</h2>
                      <p className="text-sm text-gray-500">Events across the ditch</p>
                    </div>
                  )}
                  <EventHorizontalScroll title="NZ Featured" events={sections.nzFeatured} onSelect={setSelectedEvent} />
                  <EventHorizontalScroll title="NZ Trending now" events={sections.nzTrending} onSelect={setSelectedEvent} />
                  <EventHorizontalScroll title="NZ Waitlists" events={sections.nzWaitlists} onSelect={setSelectedEvent} />
                </>
              )}

              {events.length > 0 && (
                <>
                  <h2 className="px-4 pt-5 pb-3 text-lg font-bold text-gray-900">More events</h2>
                  {renderList()}
                </>
              )}
            </>
          ) : events.length === 0 ? (
            <div className="text-center py-20 text-gray-400">No events found</div>
          ) : (
            renderList()
          )}
        </div>

        {showStella && <StellaChat onClose={() => setShowStella(false)} />}

        {selectedEvent && (
          <EventDetailModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
            onCustomize={(event, extraParams) => {
              setSelectedEvent(null);
              navigate(`/create-ticket?${extraParams || new URLSearchParams({ event_name: event.title, event_date: event.date, venue_name: event.venue || "" }).toString()}`);
            }}
          />
        )}
      </div>
    </PullToRefresh>
  );
}