export type LessonId = "read" | "needles" | "route" | "campsite" | "desert";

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
      "Next, find Chesler Park, Elephant Hill and Elephant Canyon on the real map, and read what the ground is like at each one before you walk it.",
  },
  {
    id: "route",
    number: 3,
    title: "Build your route",
    shortTitle: "Route",
    objective: "Linking real trails and reading their climbs",
    story:
      "Now build your route from real trails. Start at a trailhead and add trails one junction at a time until you are back at a trailhead.",
  },
  {
    id: "campsite",
    number: 4,
    title: "Find your campsite",
    shortTitle: "Camp",
    objective: "Choosing a designated site and splitting your days",
    story:
      "Overnight trips in the Needles use designated sites, like the five in Chesler Park. The site you pick sets how far you walk each day.",
  },
  {
    id: "desert",
    number: 5,
    title: "Prepare for the desert",
    shortTitle: "Water",
    objective: "Planning water and what it weighs",
    story:
      "Water sources here are unreliable, so you carry it all from the trailhead. Every liter adds about 2.2 lb to your pack.",
  },
];

/** Step 0 is the welcome screen, steps 1-5 are lessons, step 6 is the trip plan. */
export const WELCOME_STEP = 0;
export const COMPLETION_STEP = lessons.length + 1;
