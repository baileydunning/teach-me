export type LessonId = "read" | "needles" | "desert" | "route" | "campsite";

export type LessonMeta = {
  id: LessonId;
  number: number;
  title: string;
  shortTitle: string;
  objective: string;
  /** One or two sentences that move the trip story forward. */
  story: string;
};

/** The trip-planning mission, in order. Copy for each lesson lives with its component. */
export const lessons: LessonMeta[] = [
  {
    id: "read",
    number: 1,
    title: "Read the land",
    shortTitle: "Read",
    objective: "How contour lines show elevation and steepness",
    story:
      "Before you can choose a route, you need to read the map. Every brown line on it marks one elevation, and together they draw the shape of the land.",
  },
  {
    id: "needles",
    number: 2,
    title: "Explore the Needles",
    shortTitle: "Explore",
    objective: "Spotting canyons, high points and flats on a real map",
    story:
      "Next, find Chesler Park, Elephant Hill, Elephant Canyon and Lower Red Lake Canyon on the real map, and read what the ground is like at each one before you walk it.",
  },
  {
    id: "desert",
    number: 3,
    title: "Find and plan your water",
    shortTitle: "Water",
    objective: "Finding water on the map and planning what to carry",
    story:
      "First find where the map shows water, then decide how much to carry. In the Needles, the map and the ground do not always agree.",
  },
  {
    id: "route",
    number: 4,
    title: "Build your route",
    shortTitle: "Route",
    objective: "Linking real trails and reading their climbs",
    story:
      "Now build your route from real trails, from any trailhead on the paved road. Add trails one junction at a time until you are back at a trailhead.",
  },
  {
    id: "campsite",
    number: 5,
    title: "Find your campsite",
    shortTitle: "Camp",
    objective: "Choosing a designated site and splitting your days",
    story:
      "Overnight trips in the Needles use designated sites, like the five in Chesler Park. The site you pick sets how far you walk each day.",
  },
];

/** Step 0 is the welcome screen, steps 1-5 are lessons, step 6 is the trip plan. */
export const WELCOME_STEP = 0;
export const COMPLETION_STEP = lessons.length + 1;

/** The tutorial step number of a lesson (1-based), looked up by id so reordering lessons cannot break links. */
export function stepOf(id: LessonId): number {
  return lessons.findIndex((l) => l.id === id) + 1;
}
