import LIVE_LISTINGS from "./ticketekLiveListings.json";
import LIVE_LISTINGS_LATEST from "./ticketekLiveListingsLatest.json";

/**
 * Live Ticketek listings captured from premier.ticketek.com.au and
 * premier.ticketek.co.nz. Each entry carries the real published dates,
 * venues, cities and Ticketek artwork, plus the multi-city `sessions`
 * so one card can open every stop of a tour.
 */
export const TICKETEK_LIVE_LISTINGS = [...LIVE_LISTINGS, ...LIVE_LISTINGS_LATEST];

const SOURCE_HOST = {
  AU: "https://premier.ticketek.com.au",
  NZ: "https://premier.ticketek.co.nz",
};

const lastSessionDate = (listing) => {
  const sessions = listing.sessions || [];
  if (!sessions.length) return listing.event_date || "";
  const last = sessions[sessions.length - 1];
  return last.end_date || last.event_date;
};

/** Shape used by the local pre-search override database. */
export const liveListingSearchEntries = () =>
  TICKETEK_LIVE_LISTINGS.map((listing, index) => ({
    id: `local-live-${index + 1}`,
    title: listing.title,
    date: listing.date,
    venue: listing.venue,
    city: listing.city || "",
    image: listing.image,
    local: true,
    keys: listing.keys,
    localData: {
      event_name: listing.title,
      event_date: listing.date,
      venue_name: listing.venue,
      event_image_url: listing.image,
      presenter: "Ticketek",
    },
  }));

/** Shape stored in the Event catalogue that feeds Home, Featured and Trending. */
export const liveListingEntityRecords = (checkedAt) =>
  TICKETEK_LIVE_LISTINGS.map((listing) => {
    const sessions = listing.sessions || [];
    const searchParts = [
      listing.title,
      listing.subtitle,
      listing.venue,
      listing.city,
      listing.state,
      ...sessions.map((s) => `${s.venue_name} ${s.city}`),
    ];
    return {
      title: listing.title,
      subtitle: listing.subtitle || "",
      category: listing.category,
      event_date: listing.event_date || "",
      end_date: listing.end_date || "",
      event_time: sessions[0]?.event_time || "",
      date_label: listing.date || "",
      last_event_date: lastSessionDate(listing),
      venue_name: listing.venue_name,
      city: listing.city,
      state: listing.state,
      country: listing.country,
      image_url: listing.image,
      presenter: "Ticketek",
      is_featured: !!listing.is_featured,
      is_trending: !!listing.is_trending,
      is_waitlist: !!listing.is_waitlist,
      search_text: searchParts.filter(Boolean).join(" ").toLowerCase(),
      source_verified: true,
      source_url: SOURCE_HOST[listing.country] || SOURCE_HOST.AU,
      source_checked_at: checkedAt,
      homepage_order: listing.homepage_order ?? 99,
      sessions: sessions.map((session) => ({
        ...session,
        source_url: SOURCE_HOST[listing.country] || SOURCE_HOST.AU,
      })),
    };
  });