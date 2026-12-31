/**
 * Typical entry details published for each venue Ticketek sells for.
 * Used to pre-fill the Seating & Entry section of a new ticket so the
 * gate / level / door match the stadium. Every value stays editable —
 * a ticket's own printed details always win.
 */

const ARENA = { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" };
const STADIUM = { entry_gate: "Gate 1", level_stand: "Level 1", door_area: "Aisle 1" };
const THEATRE = { entry_gate: "Main Foyer", level_stand: "Stalls", door_area: "Door 1" };
const CRICKET = { entry_gate: "Gate 1", level_stand: "Grandstand", door_area: "Aisle 1" };

const VENUES = [
  // Sydney
  { aliases: ["afterpay arena", "qudos bank arena"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["tiktok entertainment centre", "qudos arena sydney"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["aware super theatre", "icc sydney", "international convention centre sydney"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["accor stadium", "stadium australia", "anz stadium"], info: { entry_gate: "Gate A", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["allianz stadium", "sydney football stadium"], info: { entry_gate: "Gate A", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["sydney cricket ground", "scg"], info: { entry_gate: "Gate A", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["enmore theatre", "metro theatre", "the factory theatre", "unsw roundhouse", "state theatre"], info: THEATRE },
  { aliases: ["commbank stadium", "western sydney stadium"], info: STADIUM },
  // Melbourne
  { aliases: ["rod laver arena"], info: { entry_gate: "Entry 1", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["john cain arena", "hisense arena", "melbourne arena"], info: { entry_gate: "Entry 1", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["margaret court arena"], info: { entry_gate: "Entry 1", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["marvel stadium", "etihad stadium", "docklands stadium"], info: { entry_gate: "Gate 5", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["melbourne cricket ground", "mcg"], info: { entry_gate: "Gate 3", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["ais arena", "arena joondalup"], info: ARENA },
  { aliases: ["sidney myer music bowl", "myer music bowl"], info: { entry_gate: "Gate 1", level_stand: "General Admission", door_area: "Door 1" } },
  { aliases: ["forum melbourne", "forum theatre", "palais theatre", "the timber yard", "caulfield racecourse", "junction oval"], info: THEATRE },
  // Brisbane / Gold Coast
  { aliases: ["brisbane entertainment centre"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["brisbane convention & exhibition centre", "bcec", "plenary"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["the gabba", "brisbane cricket ground"], info: { entry_gate: "Gate 1", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["suncorp stadium", "lang park"], info: { entry_gate: "Gate A", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["people first stadium", "metricon stadium", "heritage bank stadium"], info: STADIUM },
  { aliases: ["the star gold coast", "jupiters theatre", "royal queensland golf club", "northshore pavilion", "eatons hill hotel"], info: { entry_gate: "Main Entry", level_stand: "General Admission", door_area: "Door 1" } },
  // Adelaide
  { aliases: ["adelaide entertainment centre arena", "adelaide entertainment centre theatre", "aec"], info: { entry_gate: "Entry 1", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["adelaide oval"], info: { entry_gate: "Gate 2", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["coopers stadium", "hindmarsh stadium"], info: STADIUM },
  // Perth
  { aliases: ["rac arena", "perth arena"], info: { entry_gate: "Entry 1", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["optus stadium", "perth stadium"], info: { entry_gate: "Gate 1", level_stand: "Level 1", door_area: "Aisle 1" } },
  { aliases: ["hbf park", "nib stadium", "perth oval"], info: STADIUM },
  { aliases: ["riverside theatre", "perth convention and exhibition centre", "pcec", "the rechabite", "astor theatre"], info: THEATRE },
  // Canberra / Newcastle / Hobart
  { aliases: ["manuka oval"], info: { entry_gate: "Gate 1", level_stand: "Grandstand", door_area: "Aisle 1" } },
  { aliases: ["gio stadium", "canberra stadium"], info: STADIUM },
  { aliases: ["newcastle entertainment centre"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["mcdonald jones stadium", "energy australia stadium", "hunter stadium"], info: STADIUM },
  { aliases: ["mystate bank arena", "derwent entertainment centre"], info: { entry_gate: "Entry A", level_stand: "Level 1", door_area: "Door 1" } },
  { aliases: ["ninja stadium", "bellerive oval", "blundstone arena"], info: CRICKET },
  // New Zealand
  { aliases: ["hnry stadium", "sky stadium", "westpac stadium"], info: STADIUM },
  { aliases: ["stadium taranaki", "ynl stadium"], info: STADIUM },
  { aliases: ["western springs", "centennial park", "brisbane showgrounds", "flemington park", "the showgrounds"], info: { entry_gate: "Gate 1", level_stand: "General Admission", door_area: "Door 1" } },
  { aliases: ["tākina", "takina", "wellington convention"], info: THEATRE },
  { aliases: ["cello basin reserve", "basin reserve"], info: CRICKET },
  { aliases: ["mclean park", "saxton oval", "hagley oval", "bay oval", "seddon park", "university oval", "oval", "bert sutcliffe oval"], info: CRICKET },
  { aliases: ["bowl of brooklands", "brooklands"], info: { entry_gate: "Gate 1", level_stand: "General Admission", door_area: "Door 1" } },
  { aliases: ["napier municipal theatre", "great lake centre", "regent on broadway", "civic theatre", "isaac theatre royal", "southwards theatre", "royal whanganui opera house", "james hay theatre", "the opera house"], info: THEATRE },
  { aliases: ["wellington tbc", "to be announced", "various venues"], info: null },
];

const normalise = (value) => (value || "").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Resolve the published entry details for a venue name.
 * Matches on the venue's distinctive words, so "Afterpay Arena, Sydney Olympic
 * Park, NSW" and "Qudos Bank Arena" both resolve.
 */
export function getVenueEntryInfo(venueName) {
  const name = normalise(venueName);
  if (name.length < 3) return null;
  for (const venue of VENUES) {
    if (!venue.info) continue;
    if (venue.aliases.some((alias) => name.includes(alias))) return venue.info;
  }
  return null;
}

export function hasVenueEntryInfo(venueName) {
  return !!getVenueEntryInfo(venueName);
}