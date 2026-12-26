const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const artistOf = (name = "") => name.split(/\s[-–|]\s|:\s/)[0].trim() || name;

function topEntry(counts) {
  let best = null;
  Object.entries(counts).forEach(([name, count]) => {
    if (!best || count > best.count) best = { name, count };
  });
  return best;
}

export function buildWrappedStats(tickets = []) {
  const year = new Date().getFullYear();
  const mine = tickets.filter((t) => {
    const d = t.created_date ? new Date(t.created_date) : null;
    return !d || Number.isNaN(d.getTime()) || d.getFullYear() === year;
  });

  const total = mine.length;
  const months = {};
  const events = {};
  const artists = {};
  const venues = {};
  const days = {};
  let weekend = 0;

  mine.forEach((t) => {
    const d = t.created_date ? new Date(t.created_date) : null;
    if (d && !Number.isNaN(d.getTime())) {
      const month = MONTHS[d.getMonth()];
      months[month] = (months[month] || 0) + 1;
      const day = DAYS[d.getDay()];
      days[day] = (days[day] || 0) + 1;
      if (d.getDay() === 0 || d.getDay() === 6) weekend += 1;
    }
    if (t.event_name) {
      events[t.event_name] = (events[t.event_name] || 0) + 1;
      const artist = artistOf(t.event_name);
      artists[artist] = (artists[artist] || 0) + 1;
    }
    if (t.venue_name) venues[t.venue_name] = (venues[t.venue_name] || 0) + 1;
  });

  const busiestMonth = topEntry(months);
  const biggestEvent = topEntry(events);
  const topArtist = topEntry(artists);
  const topDay = topEntry(days);
  const weekendPct = total ? Math.round((weekend / total) * 100) : 0;
  const distinctEvents = Object.keys(events).length;
  const distinctVenues = Object.keys(venues).length;
  const topVenues = Object.entries(venues)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  const artistShare = total && topArtist ? topArtist.count / total : 0;
  let style = "Front Row Regular";
  if (distinctEvents >= 5) style = "Genre Hopper";
  else if (artistShare >= 0.5) style = "Loyal Fan";
  else if (weekendPct >= 50) style = "Weekend Regular";

  return {
    year,
    total,
    busiestMonth,
    biggestEvent,
    topArtist,
    topDay,
    weekendPct,
    distinctEvents,
    distinctVenues,
    topVenues,
    style,
  };
}