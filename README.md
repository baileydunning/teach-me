# Finding Your Way

Learn to read the landscape before you set foot on the trail.

Finding Your Way is a short interactive guide to reading topographic maps, framed as planning a first overnight backpacking trip in the Needles District of Canyonlands National Park. Learners start with simplified contour diagrams, then read a real topographic map, build their own route on a real trail network, choose a designated campsite and plan their water. Their choices become a personal trip plan at the end.

I picked this topic because it sits where my background meets: wilderness travel and NOLS Wilderness First Responder training, curriculum development, and frontend engineering. Map reading is a skill people often skip, and it is very visual and spatial, which suits interactive teaching.

## Getting started

Requires Node.js 22.18 or newer (the tests use Node's built-in TypeScript support).

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm test         # pure-function tests with node:test
npm run build && npm start
```

There are no environment variables and no backend. Fonts are bundled from npm, so builds work offline.

**Network at runtime:** the real-map views load USGS Topo tiles from The National Map: contours, shaded relief, drainages, springs and named landmarks. OpenTopoMap is a backup tile source. If neither can load, the app switches to a local fallback (lettered markers in Lesson 2, the real trail lines without contours in Lessons 3, 4 and 5), and every exercise still works. Trail and elevation data are bundled; nothing else is fetched at runtime.

## Learning experience

The tutorial has five lessons followed by a trip plan. It moves from simplified, fictional terrain to real geography:

1. **Read the land.** A fictional sandstone dome is shown as a map and as a side profile. Both come from one elevation function. A slider highlights the same elevation in both views. Learners then use the contour interval and an index contour to work out how much higher one point is than another. A second slider stretches a slope so learners can watch contour spacing change. Then comes the backpack question: which slope is easier?
2. **Explore the Needles.** Contour studies of a summit, a canyon and a saddle. A distance exercise uses the scale bar on the real North Connector Trail and compares the straight-line distance (1.4 mi) with the distance along the trail (2.4 mi). Then the real USGS topographic map of the Needles, from Chesler Park to the Colorado River. Learners find four labeled places (Chesler Park, Elephant Hill, Elephant Canyon and Lower Red Lake Canyon) and read from the contours whether each is flat ground, a high point or a canyon.
3. **Find and plan your water.** Water comes before the route, so learners plan around it. Finding water: learners read the blue on the map (a named spring, dashed washes, solid streams), find the springs near the trails, and decide how to plan around them, including whether to refill from the Colorado River. NPS warns that springs on maps may be dry. Planning your water: a calculator for nights, group size and liters per day, starting from the NPS minimum, shows water weight per pack.
4. **Build your route.** This lesson brings the earlier ones together. The trail network covers every trailhead on the paved park road (Elephant Hill, Salt Flat and Salt Flat Loop B, Big Spring Canyon Overlook, Slickrock, Pothole Point, Cave Spring and Roadside Ruin): 40 segments and about 72 miles, including Lower Red Lake Canyon down to the Colorado River and the Confluence Overlook. Learners pick a trailhead and extend their route one connected segment at a time, with undo and reset. Before taking a trail, they preview it highlighted on the map. When the real USGS map has loaded, they pick the closest of three answers for the trail's distance (using the miles scale bar) and its climb and descent (by counting contour lines), then see the real values, with a tip for any they missed. If the tiles cannot load, they predict instead whether the trail climbs, descends, goes up and down, or stays flat. Then they see its real climb, descent, steepest grade, elevation profile, time at 2 mph, and any campsites or springs nearby. Route totals and the profile update as they go.
5. **Find your campsite.** Designated sites near the route are listed, ordered by distance along it. Choosing one splits the trip into two days, and the feedback comments on how even the split is.
6. **Trip plan.** A printable summary built from the learner's own decisions, with a before-you-go checklist and a clear note that it is a learning exercise.

## Technical approach

- **Next.js App Router, TypeScript, Tailwind CSS 4.** A single client component (`src/components/Tutorial.tsx`) owns all lesson state in plain React state. Each lesson's choices are lifted there, so going back preserves them and they flow into the trip plan. No state library.
- **Pure logic in `src/lib/`, tested in `src/lib/*.test.ts`:**
  - `terrain.ts`: elevation functions, marching-squares contour tracing (with saddle disambiguation), profile sampling and contour-crossing counts.
  - `routes.ts`: the trail graph. Covers options from a node, extending a route only along connected segments, undo, reversing elevation samples when a segment is walked backward, route stats, route shape (loop, lollipop, out-and-back, one-way), and campsites along a route.
  - `estimate.ts`: builds three multiple-choice answers around the real value, spaced far enough apart to tell by eye.
  - `terrainRead.ts`: classifies each trail in the direction walked (climbing, descending, up and down, flat) for the predict-then-check route preview.
  - `geo.ts`: haversine distance and formatting. `water.ts`: water planning.
- **SVG diagrams** for all simplified terrain. Every map and profile is derived from the same function, so they always agree.
- **Leaflet with React Leaflet** for real maps. The basemap is USGS Topo, with OpenTopoMap as a fallback tile source (`src/components/map/tiles.ts`). It is loaded with `next/dynamic` and `ssr: false`. Both real maps have zoom buttons, an imperial scale bar and a layer switch for bold contour lines from the USGS National Map contour service, drawn over the basemap so contour spacing is easy to read. Scroll-wheel zoom is off so the page scrolls normally. Both maps can be dragged across the whole Needles trail network, and the route map zooms to your route and its next options as you build it. Attribution is shown for every source.
- **Data pipeline:** `npm run data` runs `scripts/build-trail-network.mjs`. It turns the raw downloads in `data/raw/` into `data/needles-trail-network.json` (imported by the app), `data/needles-campsites.json` and `data/needles-trails.geojson`. See [data/README.md](data/README.md).

## Geographic data

| Data | Source | License |
| --- | --- | --- |
| Trail geometry, 4WD road links, junctions, designated campsites, trailheads, named springs, Colorado and Green River lines | OpenStreetMap via the Overpass API | ODbL, © OpenStreetMap contributors |
| Elevation samples (1 m resolution) | USGS 3DEP via the Elevation Point Query Service | Public domain |
| Lesson 2 markers (Chesler Park, Elephant Hill), Soda Spring | USGS GNIS (via TopoQuest) | Public domain |
| Lesson header photos | Taken by me on a trip to the Needles | Mine |
| Basemap tiles | USGS Topo (The National Map) | Public domain |
| Bold contour overlay | USGS National Map Elevation Contours (WMS) | Public domain |
| Backup tiles | OpenTopoMap | CC-BY-SA |
| Distances, permits, water guidance | NPS Canyonlands pages and the Needles District Trails and Roads map | Public domain |

The NPS Public Trails service was the intended primary source. A count of features with `UNITCODE='CANY'` returned 0, so Canyonlands is not in that dataset, and OpenStreetMap was used instead. Connectivity comes from shared OSM node IDs, not from lines that happen to cross. Each junction was checked, and the build script fails if a junction joins fewer than three segment ends.

## Instructional design

- **Introduce, explore, practice, apply.** Each lesson opens with one short sentence, gives the learner something to manipulate, asks them to use it, then carries the result forward.
- **Learning through interaction.** Concepts are discovered by moving a slider, comparing slopes or building a route, not by reading first. Explanations sit next to the interaction they describe.
- **Progressive scaffolding.** Fictional, clean terrain comes first, then a real map with three markers, then a real trail network.
- **Reduced cognitive load.** One concept per section. Route metrics appear only once there is a route, and insight feedback only after two segments. The slope answers show the side profiles only after a correct answer, so the map view does the teaching.
- **Feedback without penalty.** Wrong answers explain what the learner is looking at and invite another try. Hints are optional. There are no scores.
- **Ownership.** Route, campsite, nights and group size all feed into a plan the learner can print.

## Accessibility

Implemented:
- Semantic HTML with one `h1` per step.
- Focus moves to the new heading on each step change.
- Visible focus rings on every control.
- Native range inputs with `aria-valuetext`.
- `aria-pressed` on toggle-style answers.
- Polite live regions for feedback and changing stats.
- Text alternatives for SVGs.
- A full button-list alternative to every map interaction, including a written description of what each Lesson 2 marker looks like on the map.
- Feedback marked with words and symbols, not just colour.
- Touch targets of at least 44 px.
- Reduced-motion support.
- No horizontal overflow at 390 px.

Not yet verified:
- Testing with a screen reader (VoiceOver or NVDA).
- A full WCAG contrast audit.

I aimed for WCAG 2.2 AA principles but have not formally checked compliance.

## Tradeoffs

- **SVG instead of 3D terrain.** Contour reading is a 2D skill, and SVG keeps the diagrams exact, accessible, light and easy to explain.
- **Built from OSM, then cleaned.** The network is generated from OSM's shared node IDs rather than drawn by hand, then cleaned: tiny dead-end spurs dropped, junctions closer than 120 m merged, and 4WD roads kept only where Devils Lane links hiking trails (the usual way to reach Lower Red Lake Canyon). 4WD-only trailheads such as Joint Trail and Peekaboo are not starting points. Their trails are in the network, but you reach them on foot from the paved road.
- **No backend.** All data is small and static, so it ships with the app.
- **Foundational scope.** No off-trail routing, pathfinding, live permits or weather. Those belong to real navigation tools, not a five-lesson introduction.
- **External tiles.** USGS Topo is official, public domain and keyless, and it is easier for beginners to read in the Needles than OpenTopoMap's dense cliff hatching. OpenTopoMap backs it up, and every map view has a local fallback.

## Known limitations

- The simplified terrain in Lessons 1 and 2 is fictional.
- OSM trail lines and campsite locations may differ from the official NPS map. Campsites are reached by short spurs that are not in the totals.
- Elevation gain uses samples every ~50 m with a small noise threshold, so it is an estimate.
- Map tiles and the contour overlay depend on USGS (or OpenTopoMap as backup) being available. Live tiles and the overlay were checked in the running app in desktop Chrome. The local fallback was tested by blocking tile requests.
- The Elephant Canyon marker is a point on the OSM Elephant Canyon Trail rather than a GNIS point, because GNIS places Elephant Canyon at its mouth, far to the north.
- Only Chromium (desktop and a 390 px mobile viewport) has been tested.
- This is an educational planning exercise, not a navigation tool, a verified safe route or a permit reservation.

## Future improvements

More of the Needles network, a hot-weather water adjustment, offline tiles, more adaptive hints, screen reader testing, and resources for educators.

## Tools and AI assistance

I built this with Claude (Anthropic) as a pair programmer.

- **What Claude did:** proposed the architecture, wrote most of the code, and ran the lint, build, tests and headless-browser screenshot checks of desktop and mobile layouts.
- **Data retrieval:** Claude queried the NPS, Overpass and USGS services through my own Chrome browser, because its sandbox could not reach them.
- **What I did:** set the direction (the Needles trip-planning mission and the route builder), reviewed the design and code, and ________ (fill in your own testing and changes).

## Time spent

_To be filled in: ___ hours._
