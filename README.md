# Finding Your Way

Learn to read the landscape before you set foot on the trail.

An interactive tutorial that teaches topographic map reading through planning an overnight backpacking trip in the Needles District of Canyonlands National Park.

**[Live Demo](https://baileydunning.github.io/teach-me/)**

## Why this topic?

I've backpacked through Canyonlands, completed NOLS Wilderness First Responder training, and spent considerable time navigating off-trail. Every photograph in the tutorial is from my own trip.

This project brings together my background in wilderness travel, curriculum development, and frontend engineering.

## Getting started

Requires Node.js 22.18 or newer.

​```bash
npm ci
npm run dev
​```

Open http://localhost:3000. No backend or environment variables required.

## Learning experience

Five lessons progress from foundational concepts to real-world application:

1. **Read the land:** Explore contour lines and elevation profiles.
2. **Explore the Needles:** Identify landforms and estimate distances.
3. **Plan your water:** Interpret water sources and calculate carrying requirements.
4. **Build your route:** Connect real trails and evaluate elevation changes.
5. **Find your campsite:** Divide your route into manageable hiking days.

Learners receive contextual feedback throughout, and their decisions generate a personalized, printable trip plan.

## Technical approach

- Next.js, React, TypeScript, and Tailwind CSS.
- SVG terrain visualizations generated from shared elevation functions.
- Leaflet maps with 40 connected trail segments covering approximately 72 miles.
- Pure, independently testable functions for terrain, routing, and estimates.
- Bundled geographic data with reproducible processing and local map fallbacks.
- GitHub Actions for CI and GitHub Pages deployment.

## Accessibility

Designed with WCAG 2.2 AA in mind:

- Keyboard navigation and alternatives to map interactions.
- Adjustable text size, high contrast, dark mode, and Atkinson Hyperlegible font.
- Read-aloud functionality and imperial/metric units.
- Accessible feedback, focus management, and reduced-motion support.
- Responsive desktop and mobile layouts.

## Testing

​```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
​```

- 28 unit tests covering domain logic.
- 11 Playwright tests covering the tutorial, keyboard navigation, accessibility, and responsive layouts.
- CI validates code quality, geographic data, tests, and the production build.

## Tradeoffs and limitations

- **SVG over 3D:** Lightweight visualizations focused on learning.
- **Static data over a backend:** Simple, reliable deployment.
- **External map tiles:** Real geographic context with local fallbacks.

Geographic estimates are approximate. This is an educational exercise, not a substitute for backcountry navigation or trip planning.

With more time, I would prioritize learner usability studies, screen reader testing, and broader browser coverage.

## Data sources

- OpenStreetMap — trail geometry, campsites, springs, and rivers.
- USGS — elevation data, topographic maps, and contours.
- OpenTopoMap — backup map tiles.
- National Park Service — water, permit, and trail guidance.

## Tools and time

- **Libraries:** Leaflet, React Leaflet, Fontsource.
- **Testing:** Node.js test runner, Playwright, axe-core, ESLint.
- **AI assistance:** Claude for implementation, debugging, testing, and documentation. I directed the instructional design, user experience, and technical decisions.

**Time spent:** Approximately 4 hours.
