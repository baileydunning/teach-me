# Finding Your Way

Learn to read the landscape before you set foot on the trail.

An interactive tutorial that teaches topographic map reading through planning an overnight backpacking trip in the Needles District of Canyonlands National Park.

**[Live Demo](https://baileydunning.github.io/teach-me/)**

## Why this topic?

I've backpacked through Canyonlands, completed NOLS Wilderness First Responder training, and spent considerable time navigating off-trail. Every photograph in the tutorial is from my own trip.

This project brings together three areas of my background: wilderness travel, curriculum development, and frontend engineering.

## Getting started

Requires Node.js 22.18 or newer.

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

```bash
npm run lint
npm test
npm run test:e2e
npm run build
npm run data
```

Before the first end-to-end run, install the test browser with `npx playwright install chromium`.

No backend or environment variables required.

## Learning experience

The tutorial progresses from simplified terrain to real-world application:

1. **Read the land:** Explore interactive contour diagrams and elevation profiles.
2. **Explore the Needles:** Identify landforms and estimate distances on a real map.
3. **Plan your water:** Interpret water sources and calculate carrying requirements.
4. **Build your route:** Connect trails, estimate elevation changes, and evaluate terrain.
5. **Choose a campsite:** Divide the route into manageable days.

The learner's decisions generate a personalized, printable trip plan.

Each lesson emphasizes active discovery, progressive scaffolding, reduced cognitive load, and constructive feedback rather than passive reading.

## Technical approach

- Next.js App Router, TypeScript, React, and Tailwind CSS.
- SVG terrain visualizations generated from shared elevation functions.
- Leaflet maps using USGS and OpenStreetMap data.
- Graph-based route construction with 40 trail segments covering approximately 72 miles.
- Bundled geographic data and local fallbacks when external map tiles are unavailable.
- GitHub Actions for CI and GitHub Pages deployment.

## Architecture

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "Inter, sans-serif", "lineColor": "#3d5c49", "primaryTextColor": "#1f2722"}}}%%
flowchart LR
    subgraph build["Data build (npm run data)"]
        direction TB
        osm["data/raw/osm-needles-network.json<br/>OSM trails, campsites, springs"]
        usgs["data/raw/usgs-elevation-samples.json<br/>USGS 3DEP elevations"]
        rivers["data/raw/osm-rivers.json<br/>Colorado and Green rivers"]
        script["scripts/build-trail-network.mjs<br/>validates junctions, computes lengths,<br/>attaches elevations, filters sites"]
        network_json["data/needles-trail-network.json"]
        extras["needles-campsites.json<br/>needles-trails.geojson"]
        osm --> script
        usgs --> script
        rivers --> script
        script --> network_json
        script --> extras
    end

    subgraph app["Next.js app (static, runs in the browser)"]
        direction TB
        tutorial["Tutorial.tsx<br/>holds all lesson state"]
        content["src/content<br/>lessons, terrains, network, photos"]
        lessons["Lessons<br/>contours, landforms, distance,<br/>water, route builder, campsite"]
        lib["src/lib<br/>terrain, routes, estimate, water, units, geo"]
        svg["SVG terrain and<br/>elevation profiles"]
        maps["Leaflet maps<br/>TopoMap, RouteMap"]
        fallback["Local map fallbacks"]
        completion["Completion.tsx<br/>printable trip plan"]
        settings["Settings and read-aloud<br/>localStorage, Web Speech API"]

        content --> tutorial
        tutorial --> lessons
        lessons --> lib
        lessons --> svg
        lessons --> maps
        maps -. tiles fail .-> fallback
        tutorial --> completion
        settings -.-> lessons
    end

    subgraph tiles["External map services"]
        direction TB
        usgs_topo["USGS Topo tiles"]
        otm["OpenTopoMap tiles<br/>backup"]
        contours["USGS contour WMS"]
    end

    network_json --> content
    maps --> usgs_topo
    maps -.-> otm
    maps --> contours

    subgraph deploy["CI and deploy"]
        direction TB
        ci["GitHub Actions CI<br/>lint, unit tests,<br/>data up to date, build"]
        pages["GitHub Pages<br/>static export"]
        ci --> pages
    end

    app --> deploy

    classDef raw fill:#dfe3d3,stroke:#8d9c80,color:#1f2722
    classDef process fill:#3d5c49,stroke:#22402f,color:#f4eee2
    classDef output fill:#22402f,stroke:#22402f,color:#f4eee2
    classDef core fill:#22402f,stroke:#22402f,color:#f4eee2
    classDef module fill:#f4eee2,stroke:#3d5c49,color:#1f2722
    classDef water fill:#2f5f86,stroke:#2f5f86,color:#f4eee2
    classDef ship fill:#dfe3d3,stroke:#3d5c49,color:#1f2722

    class osm,usgs,rivers raw
    class script process
    class network_json,extras output
    class tutorial,completion core
    class content,lessons,lib,svg,maps,fallback,settings module
    class usgs_topo,otm,contours water
    class ci,pages ship

    style build fill:#ebe2d0,stroke:#8d9c80,color:#22402f
    style app fill:#ebe2d0,stroke:#8d9c80,color:#22402f
    style tiles fill:#e3ebf2,stroke:#2f5f86,color:#2f5f86
    style deploy fill:#ebe2d0,stroke:#8d9c80,color:#22402f
```

## Accessibility

Designed with WCAG 2.2 AA in mind:

- Keyboard navigation and alternatives to map interactions.
- Adjustable text size, high contrast, dark mode, and Atkinson Hyperlegible font.
- Read-aloud functionality and imperial/metric units.
- Accessible feedback, focus management, and reduced-motion support.
- Responsive desktop and mobile layouts.

## Testing

- **Unit tests** (`npm test`, 28 tests): route graph connectivity, segment reversal, loops, contour tracing, estimate choices and unit formatting.
- **End-to-end tests** (`npm run test:e2e`, 11 Playwright tests in `e2e/`), run against the production build with map tiles blocked, so they exercise the local map fallbacks and never depend on external services:
  - **Walkthrough:** welcome screen through every lesson, an out-and-back trip into Chesler Park, a campsite and the trip plan, plus connected-trail options, undo, start over, and links back to earlier lessons.
  - **Keyboard:** every lesson finished with Tab and Enter alone, focus on each new heading, and the settings dialog opened, used and closed from the keyboard.
  - **Accessibility:** no axe-core violations (WCAG 2.2 A and AA, plus best practices) on any screen in light, dark, high contrast, and dark with high contrast.
  - **Layout and settings:** no sideways scrolling at 390px, metric units update the trip numbers, and settings survive a reload.
- **CI:** lint, unit tests, a data freshness check, the production build and the end-to-end tests run on every pull request and push. The Pages deploy runs only after they all pass.
- **Not tested:** screen readers, Safari, Firefox and physical mobile devices.

## Tradeoffs and limitations

- **SVG over 3D:** Lightweight, accessible terrain visualizations that directly support contour reading.
- **Static data over a backend:** Keeps deployment simple and eliminates unnecessary infrastructure.
- **External map tiles:** Real geographic context with functional local fallbacks.
- **Foundational scope:** Prioritizes learning over comprehensive navigation functionality.

Elevation estimates and campsite locations are approximate. This is an educational exercise, not a substitute for backcountry navigation or trip planning.

With more time, I would conduct learner usability studies, test with screen readers and additional browsers, and refine geographic accuracy.

## Data sources

- OpenStreetMap: Trail geometry, campsites, springs, and rivers (ODbL).
- USGS: Elevation data, topographic maps, and contour overlays (public domain).
- OpenTopoMap: Backup map tiles (CC-BY-SA).
- National Park Service: Water, permit, and trail guidance.

## Tools and technologies

- **Framework:** Next.js, React, TypeScript, Tailwind CSS
- **Mapping:** Leaflet, React Leaflet
- **Typography:** Fontsource, Atkinson Hyperlegible
- **Testing:** Node.js test runner, Playwright, axe-core, ESLint
- **Deployment:** GitHub Actions, GitHub Pages
- **AI assistance:** Claude for implementation, debugging, testing, and documentation. I directed the instructional design, user experience, and technical decisions.

**Time spent:** Approximately 4 hours.