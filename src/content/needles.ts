/**
 * Real places in the Needles District, Canyonlands National Park.
 *
 * Chesler Park and Elephant Hill coordinates and feature classes are from the
 * USGS Geographic Names Information System (GNIS). The Elephant Canyon point is
 * on the Elephant Canyon Trail (OpenStreetMap), on the stretch NPS describes as
 * travelling along the bottom of the canyon; GNIS places its own Elephant
 * Canyon point at the canyon's mouth, far to the north. All three names are
 * printed on the USGS Topo basemap, so learners can find them by their labels.
 */

export type SiteFeature = "canyon" | "summit" | "flat";

export type NeedlesSite = {
  id: string;
  letter: string;
  name: string;
  feature: SiteFeature;
  lat: number;
  lng: number;
  /** What the contour pattern looks like here, for the explanation and the text alternative. */
  pattern: string;
  /** Why it matters when planning a trip. */
  tripNote: string;
};

export const needlesSites: NeedlesSite[] = [
  {
    id: "chesler-park",
    letter: "A",
    name: "Chesler Park",
    feature: "flat",
    lat: 38.108598,
    lng: -109.853459,
    pattern: "Few contour lines cross this area, and the ones that do are spread far apart.",
    tripNote: "A broad grassy park ringed by sandstone spires. Gentle ground is easy to cross with a full pack.",
  },
  {
    id: "elephant-hill",
    letter: "B",
    name: "Elephant Hill",
    feature: "summit",
    lat: 38.134431,
    lng: -109.831236,
    pattern: "Contour lines curve around this spot, and the elevations rise toward it.",
    tripNote: "The Elephant Hill trailhead, a common start for Chesler Park hikes, is named for it. High points make good landmarks.",
  },
  {
    id: "elephant-canyon",
    letter: "C",
    name: "Elephant Canyon",
    feature: "canyon",
    lat: 38.102127,
    lng: -109.834288,
    pattern:
      "Contour lines bend into tight V shapes along the canyon, and the Vs point up-canyon, toward higher ground.",
    tripNote: "Canyon floors are where water collects and flows, so they can flood in a storm.",
  },
];

export const featureLabel: Record<SiteFeature, string> = {
  canyon: "a canyon",
  summit: "a high point",
  flat: "open, nearly flat ground",
};

/** Answer choices, written as what the contours show. */
export const featureChoices: { id: SiteFeature; label: string }[] = [
  { id: "flat", label: "Nearly flat: few lines, far apart" },
  { id: "summit", label: "A high point: lines curve around it" },
  { id: "canyon", label: "A canyon: lines bend into Vs" },
];

export type MapPrompt = { siteId: string; question: string; hint: string };

export const mapPrompts: MapPrompt[] = [
  {
    siteId: "chesler-park",
    question: "Find Chesler Park (marker A). What do the contour lines there tell you?",
    hint: "Count how many lines cross the open area inside the spires, and how far apart they are.",
  },
  {
    siteId: "elephant-hill",
    question: "Find Elephant Hill (marker B). What shape do the contours make around it?",
    hint: "Follow the lines near the label. Do they wrap around one spot?",
  },
  {
    siteId: "elephant-canyon",
    question: "Find Elephant Canyon (marker C). What do the contours do along it?",
    hint: "Look where the lines cross the canyon floor. Do they bend sharply?",
  },
];

/** The map view, kept to the area around the three markers. */
export const needlesView = {
  center: { lat: 38.1215, lng: -109.861 },
  zoom: 14,
  bounds: {
    south: 38.095,
    west: -109.91,
    north: 38.148,
    east: -109.812,
  },
};
