# Trail network data

All data is bundled. The app makes no trail or elevation requests at runtime.

## Raw downloads (`data/raw/`)

**`osm-needles-network.json`** holds the trail network built from OpenStreetMap on 2026-12-18 (the OSM snapshot timestamp is in the file). It was queried in the bounding box 38.00 to 38.22 N, 110.00 to 109.70 W:

```
way["highway"~"^(path|footway)$"](38.00,-110.00,38.22,-109.70);
way["highway"="track"](38.00,-110.00,38.22,-109.70);
node["tourism"~"camp_site|camp_pitch"](38.00,-110.00,38.22,-109.70);
node["highway"="trailhead"](38.00,-110.00,38.22,-109.70);
node["natural"="spring"](38.00,-110.00,38.22,-109.70);
```

How the network was built (also recorded in the file's `curation` field):

- Ways were split only at OSM nodes shared between ways. Shared nodes are how OSM records a real connection, so lines that only cross never make a junction.
- Only the parts reachable from the paved-road trailheads were kept: Elephant Hill, Salt Flat and Salt Flat Loop B, Big Spring Canyon Overlook, Slickrock, Pothole Point, Cave Spring and Roadside Ruin.
- 4WD roads (`highway=track`) were kept only where Devils Lane links hiking trails (Devils Kitchen, Lower Red Lake Canyon, Cyclone Canyon). Segments that run partly on it say so in their names.
- Dead-end spurs under 250 m (side viewpoints and campsite spurs) and unnamed dead ends were removed, except the Confluence Overlook spur. Junctions closer than 120 m were merged, and where that moved a segment end, the junction point was added so every segment ends exactly on its node.
- Geometry is simplified with a 2 m Douglas-Peucker tolerance.
- The file was built in a browser (the build sandbox cannot reach OSM or USGS) and saved as one JSON file, so nothing was retyped.

**`usgs-elevation-samples.json`** holds elevations evenly spaced about every 50 m along each segment, from the USGS Elevation Point Query Service (`epqs.nationalmap.gov/v1/json`, 3DEP, 1 m lidar, meters).

**`osm-rivers.json`** holds the Colorado and Green River centerlines from OpenStreetMap (`way["waterway"="river"]["name"~"Colorado River|Green River"]`), simplified with a 15 m tolerance. They are drawn on the maps for orientation only.

## Processing

`npm run data` runs `scripts/build-trail-network.mjs`, which:

- recomputes segment lengths from the geometry and spreads the elevation samples along them
- fails if a segment does not end on its node, a node is unused, or a junction joins fewer than three segment ends
- keeps designated backpacking sites (two letters and a number, such as CP3) within 450 m of a trail, and named springs within 600 m

## Outputs

- `needles-trail-network.json`: nodes, segments, campsites and springs, imported by the app
- `needles-campsites.json`: the campsite list
- `needles-trails.geojson`: the curated segments, viewable in any GIS tool

## Licensing

- Trail data: © OpenStreetMap contributors, ODbL. These derived files are shared under the same license.
- Elevations: USGS, public domain.

## Notes

- The NPS Public Trails service (`NPS_Public_Trails/MapServer/0`) returned 0 features for `UNITCODE='CANY'`, so it could not be used.
- Cross-check against the official NPS map: https://www.nps.gov/cany/planyourvisit/upload/NeedlesTrailsandRoads2026_with-Davis-Road-Setback-update.pdf
