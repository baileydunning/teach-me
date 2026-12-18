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
      "You unfold the map on the kitchen table. It is covered in thin brown lines. Before they can help you choose a route, you need to know what a single line means.",
  },
  {
    id: "needles",
    number: 2,
    title: "Explore the Needles",
    shortTitle: "Explore",
    objective: "Spotting canyons, high points and flats on a real map",
    story:
      "Now the lines make sense on paper. Time to find the places other hikers keep mentioning, Chesler Park, Elephant Hill and Elephant Canyon, and see what the ground is really like there.",
  },
  {
    id: "route",
    number: 3,
    title: "Build your route",
    shortTitle: "Route",
    objective: "Linking real trails and reading their climbs",
    story:
      "You know the landmarks. Now trace your trip with your finger: pick a trailhead, then choose your trails one junction at a time until you are back at the car.",
  },
  {
    id: "campsite",
    number: 4,
    title: "Find your campsite",
    shortTitle: "Camp",
    objective: "Choosing a designated site and splitting your days",
    story:
      "Your route is drawn. Somewhere along it you will stop for the night, at one of the park's designated backcountry sites. Where you stop decides how long each day is.",
  },
  {
    id: "desert",
    number: 5,
    title: "Prepare for the desert",
    shortTitle: "Water",
    objective: "Planning water and what it weighs",
    story:
      "One last thing before you pack. Out there you cannot count on finding water, so everything you drink, you carry from the trailhead.",
  },
];

/** Step 0 is the welcome screen, steps 1-5 are lessons, step 6 is the trip plan. */
export const WELCOME_STEP = 0;
export const COMPLETION_STEP = lessons.length + 1;
