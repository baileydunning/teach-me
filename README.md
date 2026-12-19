# Finding Your Way

Learn to read the landscape before you set foot on the trail.

Finding Your Way is a short interactive guide to reading topographic maps, framed as planning a first overnight backpacking trip in the Needles District of Canyonlands National Park. Learners start with simplified contour diagrams, then read a real USGS topographic map, find and plan their water, build their own route on a real trail network, and choose a designated campsite. Their choices become a personal trip plan at the end.

## Why this topic, and why the Needles

I have backpacked through Canyonlands, and the Needles is a place that means a lot to me. Every photo in this app is one I took on that trip: the spires above the trail, the slickrock scrambles, the sandy washes, the arches and camp. Building a lesson around a place I have walked made it easier to know what a first-time visitor needs to understand before they go.

That trip is also where I learned how much water planning matters. We ran out of water and had to drink from the Colorado River. It was dyed red with sediment and was the dirtiest water I have ever drunk. That is why the water lesson comes before the route, and why refilling from the river is one of its answer choices, with NPS guidance on why it is a poor plan.

I have also done many off-route hikes, where there is no trail to follow and the map is the only guide. That is where reading a map stops being a nice skill and becomes a necessary one. You need to see a canyon, a cliff band or a saddle in the contour lines before you reach it, judge how far and how steep a line really is, and know that a blue mark on the map is not a promise of water. In the Needles those mistakes are serious: water is scarce, canyons can flood, and the trails cross slickrock where the route is easy to lose.

The topic also sits where my background meets: wilderness travel and NOLS Wilderness First Responder training, curriculum development, and frontend engineering. Map reading is very visual and spatial, which suits interactive teaching, and it is a skill people often skip.

## Getting started

Requires Node.js 22.18 or newer (the tests use Node's built-in TypeScript support).

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm test         # pure-function tests with node:test
npm run build && npm start
npm run data     # rebuild data/*.json from the raw downloads in data/raw/
```

There are no environment variables and no backend. Fonts are bundled from npm, so builds work offline.

**Network at runtime:** the real-map views load USGS Topo tiles and a USGS contour overlay from The National Map. OpenTopoMap is a backup tile source. If neither can load, the app switches to a local fallback (lettered markers in Lesson 2, the real trail lines without contours in Lessons 3 to 5), and every exercise still works. Trail, elevation, campsite, spring and river data are bundled; nothing else is fetched at runtime.

## CI and deployment

Two GitHub Actions workflows live in `.github/workflows/`:

- **`ci.yml`** runs on pull requests and on pushes to branches other than `main`: `npm ci`, lint, the unit tests, a check that `data/*.json` matches what `npm run data` builds from `data/raw/`, and `next build` (which includes the TypeScript type check).
- **`deploy.yml`** runs on pushes to `main` (or by hand from the Actions tab). It runs the same checks, builds a static export and publishes it to GitHub Pages at `https://baileydunning.github.io/teach-me/`.

The app has no server code, so it exports to plain files. The static build is switched on by environment variables in the workflow (`STATIC_EXPORT=true`, plus the Pages base path from `actions/configure-pages`), so local `npm run build && npm start` is unchanged. To try the export locally:

```bash
STATIC_EXPORT=true PAGES_BASE_PATH=/teach-me npm run build   # writes out/
```

To turn on Pages: in the repository's Settings > Pages, set Source to **GitHub Actions**. A GitHub Pages site is public, even when the repository is private (where Pages needs a paid plan).

## Learning experience

The tutorial has five lessons followed by a trip plan. It moves from simplified, fictional terrain to real geography, and each lesson uses what the earlier ones taught.

1. **Read the land.** A fictional sandstone dome is shown as a map and as a side profile, both from one elevation function. A slider highlights the same elevation in both views. Learners use the contour interval and an index contour to work out how much higher one point is than another, stretch a slope to watch contour spacing change, and answer the backpack question: which slope is easier?
2. **Explore the Needles.** Contour studies of a summit, a canyon and a saddle. A distance exercise uses the scale bar on the real North Connector Trail and compares the straight-line distance (1.4 mi) with the distance along the trail (2.4 mi). Then the real USGS map of the Needles, from Chesler Park to the Colorado River: learners find four labeled places (Chesler Park, Elephant Hill, Elephant Canyon and Lower Red Lake Canyon) and read from the contours whether each is flat ground, a high point or a canyon.
3. **Find and plan your water.** This comes before the route, so learners plan around it. They read the blue on a topographic map (named springs, dashed washes, solid streams and the Colorado River), see the springs near the trails, and decide how to plan, including whether to refill from the river. The feedback draws on NPS guidance: springs on maps may be dry, water is found only seasonally in some canyons, and river water is hard to purify. A calculator for nights, group size and liters per day, starting from the NPS minimum of 4 liters per person per day, shows the water weight in each pack.
4. **Build your route.** The trail network covers every trailhead on the paved park road (Elephant Hill, Salt Flat and Salt Flat Loop B, Big Spring Canyon Overlook, Slickrock, Pothole Point, Cave Spring and Roadside Ruin): 40 segments and about 72 miles, including Lower Red Lake Canyon down to the Colorado River and the Confluence Overlook. Hovering or focusing a trailhead in the list pulses it on the map. Learners extend their route one connected trail at a time, with undo and reset, and preview each trail before taking it. When the real map has loaded, they pick the closest of three answers for its distance (using the miles scale bar) and its climb and descent (by counting contour lines), then see the real values, with a tip for any they missed. Without tiles, they predict instead whether it climbs, descends, goes up and down, or stays flat. Then they see its real climb, descent, steepest grade, elevation profile, time at 2 mph, and any campsites or springs nearby. The map zooms to the route and its next options as it grows.
5. **Find your campsite.** Designated backcountry sites near the route are listed in order along it. Choosing one splits the trip into days, and the feedback comments on how even the split is.
6. **Trip plan.** A printable summary built from the learner's own decisions, with a before-you-go checklist and a clear note that it is a learning exercise.

## Technical approach

- **Next.js App Router, TypeScript, Tailwind CSS 4.** A single client component (`src/components/Tutorial.tsx`) owns all lesson state in plain React state. Each lesson's choices are lifted there, so going back preserves them and they flow into the trip plan. No state library.
- **Pure logic in `src/lib/`, tested in `src/lib/*.test.ts`:**
  - `terrain.ts`: elevation functions, marching-squares contour tracing (with saddle disambiguation), profile sampling and contour-crossing counts.
  - `routes.ts`: the trail graph. Covers options from a node, extending a route only along connected segments, loops that start and end at one trailhead, undo, reversing elevation samples when a segment is walked backward, route stats, route shape (loop, lollipop, out-and-back, one-way), and campsites along a route.
  - `estimate.ts`: builds three multiple-choice answers around the real value, spaced far enough apart to tell by eye.
  - `terrainRead.ts`: classifies each trail in the direction walked (climbing, descending, up and down, flat) for the predict-then-check preview.
  - `geo.ts`: haversine distance and formatting. `units.ts`: miles and feet or kilometers and meters. `water.ts`: water planning.
- **Display settings** live in `src/components/settings/`: a small store read with `useSyncExternalStore` (the server render uses the defaults, and the client picks up saved settings without a hydration mismatch), `data-*` attributes on `<html>` that the CSS keys off, and CSS variable overrides for the dark and high-contrast themes.
- **SVG diagrams** for all simplified terrain. Every map and profile is derived from the same function, so they always agree.
- **Leaflet with React Leaflet** for real maps, loaded with `next/dynamic` and `ssr: false`. The basemap is USGS Topo, with OpenTopoMap as a fallback (`src/components/map/tiles.ts`). Both real maps have:
  - zoom buttons and a printed-map style scale bar in miles or kilometers (`MilesScale.tsx`)
  - a layer switch for bold contour lines from the USGS contour service (`ContourOverlay.tsx`), drawn over the basemap so contour spacing is easy to read
  - the Colorado and Green Rivers drawn in blue, with labels for the Colorado River and the Confluence Overlook
  - dragging across the whole Needles trail network, with scroll-wheel zoom off so the page still scrolls
- **Data pipeline:** `npm run data` runs `scripts/build-trail-network.mjs`. It turns the raw downloads in `data/raw/` into `data/needles-trail-network.json` (imported by the app), `data/needles-campsites.json` and `data/needles-trails.geojson`, and fails if a segment does not end on its node or a junction joins fewer than three segment ends. See [data/README.md](data/README.md).

## Geographic data

| Data | Source | License |
| --- | --- | --- |
| Trail geometry, 4WD road links, junctions, designated campsites, trailheads, named springs, Colorado and Green River lines | OpenStreetMap via the Overpass API | ODbL, © OpenStreetMap contributors |
| Elevation samples (1 m resolution, every ~50 m) | USGS 3DEP via the Elevation Point Query Service | Public domain |
| Lesson 2 markers (Chesler Park, Elephant Hill), Soda Spring | USGS GNIS (via TopoQuest) | Public domain |
| Lesson header photos | Taken by me in the Needles | Mine |
| Basemap tiles | USGS Topo (The National Map) | Public domain |
| Bold contour overlay | USGS National Map Elevation Contours (WMS) | Public domain |
| Backup tiles | OpenTopoMap | CC-BY-SA |
| Distances, permits, water guidance | NPS Canyonlands pages and the Needles District Trails and Roads map | Public domain |

The NPS Public Trails service was the intended primary source. A count of features with `UNITCODE='CANY'` returned 0, so Canyonlands is not in that dataset, and OpenStreetMap was used instead. Connectivity comes from shared OSM node IDs, not from lines that happen to cross. The network was built in a browser (the build sandbox could not reach OSM or USGS) and saved as one file, so no data was retyped by hand.

## Instructional design

- **Introduce, explore, practice, apply.** Each lesson opens with one short sentence, gives the learner something to manipulate, asks them to use it, then carries the result forward.
- **Learning through interaction.** Concepts are discovered by moving a slider, comparing slopes or building a route, not by reading first. Explanations sit next to the interaction they describe.
- **Progressive scaffolding.** Fictional, clean terrain comes first, then a real map with four markers, then water planning, then the full trail network.
- **Reduced cognitive load.** One concept per section. Route metrics appear only once there is a route. The slope answers show the side profiles only after a correct answer, so the map does the teaching.
- **Feedback without penalty.** Wrong answers explain what the learner is looking at and invite another try. Hints are optional. There are no scores.
- **Ownership.** Route, campsite, nights and group size all feed into a plan the learner can print.

## Accessibility

A gear button in the header of every screen opens **Display settings**, a native modal dialog that traps focus, closes with Escape and returns focus to the gear. Settings apply right away, are saved in the browser, and are applied by a small inline script before first paint, so there is no flash of the wrong theme.

- **Theme:** match my device, light or dark. The topographic maps stay light so their colors read correctly; markers and labels on them keep the light map palette.
- **Text size:** normal, large (112.5%) or larger (125%), scaling the whole interface.
- **High contrast:** darker text and borders in either theme, and thicker, stronger trail lines on both maps.
- **Easier-to-read font:** Atkinson Hyperlegible, a typeface designed for readers with low vision, bundled from npm so it works offline.
- **Units:** miles and feet, or kilometers and meters, for trip distances, climbs, elevation profiles, the scale bars, the estimate questions and water weight. The practice diagrams and the USGS map contours stay in feet, as printed, and metric hints give the meter equivalent (40 ft, about 12 m).

**Read aloud:** every lesson, the welcome screen and the trip plan have a Read aloud button that reads the screen's text with the browser's built-in voice (the Web Speech API). It skips buttons, navigation and the map, stops when you change steps, and is hidden in browsers without speech support.

Also built in:
- A skip link to the lesson content, one `h1` per step, and focus moved to the new heading on each step change.
- Every task can be done with the keyboard. Each map interaction has a list alternative (trailheads, trails, campsites, the Lesson 2 markers), and focusing a trailhead in the list pulses it on the map, as hovering does.
- Visible focus rings on every control, and touch targets of at least 44 px.
- Native range inputs with `aria-valuetext`, and `aria-pressed` on toggle-style answers.
- Polite live regions for feedback and changing stats.
- Text alternatives for every SVG, including a written summary of each elevation profile and of what each Lesson 2 marker looks like on the map.
- Feedback marked with words and symbols, not just color.
- Reduced-motion support, including a still ring in place of the map pulse.

I aimed for WCAG 2.2 AA. Automated checks pass (see Testing), but I have not done a formal audit or tested with a screen reader.

## Testing

What was run:
- `npm run lint`, TypeScript and `npm run build` pass.
- `npm test`: 28 tests of the pure logic, including that every segment connects known nodes, routes can only extend along connected trails, segments reverse correctly when walked backward, loops are recognized, and the Colorado River and Confluence Overlook are reachable from Elephant Hill.
- A scripted headless-browser run (Playwright, Chromium) through every lesson to the trip plan, with no page errors. Map tiles cannot load in that environment, so it exercises the local fallback.
- Live tiles, the contour overlay and the river lines were checked in the running app in desktop Chrome.
- Every step was checked at 390 px and 1280 px wide for horizontal overflow (none found).
- axe-core (4.x) found no violations on any screen, including the settings dialog and a route in progress, in four combinations: light, dark, high contrast, and dark with high contrast. Color contrast is part of that check.
- A scripted keyboard-only run: every screen's controls are reachable with Tab, every lesson can be finished with the keyboard, and the settings dialog opens with Enter, closes with Escape and returns focus to the gear.

Not tested: screen readers (VoiceOver, NVDA), Safari and Firefox, and real phones.

## Tradeoffs

- **SVG instead of 3D terrain.** Contour reading is a 2D skill, and SVG keeps the diagrams exact, accessible, light and easy to explain.
- **Built from OSM, then cleaned.** The network is generated from OSM's shared node IDs rather than drawn by hand, then cleaned: tiny dead-end spurs dropped, junctions closer than 120 m merged, and 4WD roads kept only where Devils Lane links hiking trails (the usual way to reach Lower Red Lake Canyon). Trailheads reached only by 4WD road, such as Joint Trail and Peekaboo, are not starting points. Their trails are in the network, reached on foot from the paved road.
- **No backend.** All data is small and static, so it ships with the app.
- **Foundational scope.** No off-trail routing, pathfinding, live permits or weather. Those belong to real navigation tools, not a five-lesson introduction.
- **External tiles.** USGS Topo is official, public domain and keyless, and it is easier for beginners to read in the Needles than OpenTopoMap's dense cliff hatching. OpenTopoMap backs it up, and every map view has a local fallback.

## Known limitations

- The simplified terrain in Lessons 1 and 2 is fictional.
- OSM trail lines and campsite locations may differ from the official NPS map. Campsites are reached by short spurs that are not in the totals.
- Elevation gain uses samples every ~50 m with a small noise threshold, so it is an estimate.
- Map tiles and the contour overlay depend on USGS (or OpenTopoMap as backup) being available. In the no-tiles fallback map, trailhead labels near Salt Flat and the paved road can overlap.
- The Elephant Canyon and Lower Red Lake Canyon markers are points on those OSM trails rather than GNIS points.
- This is an educational planning exercise, not a navigation tool, a verified safe route or a permit reservation.

## Future improvements

Screen reader testing, the 4WD-road trailheads, an off-trail navigation lesson (reading a line across country from the contours alone), a hot-weather water adjustment, offline tiles, more adaptive hints, and resources for educators.

## Tools and AI assistance

I built this with Claude (Anthropic) as a pair programmer.

- **What Claude did:** proposed the architecture, wrote most of the code, and ran the lint, build, tests and headless-browser checks.
- **Data retrieval:** Claude queried the NPS, Overpass and USGS services through my own Chrome browser, because its sandbox could not reach them, and saved the built trail network to my Downloads folder.
- **What I did:** set the direction (the Needles trip-planning mission, the route builder, the water lesson and the full trailhead network), took the photos, reviewed the design and code, and ________ (fill in your own testing and changes).

## Time spent

_To be filled in: ___ hours._
