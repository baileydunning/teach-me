# Trail network data

All data is bundled. The app makes no trail or elevation requests at runtime.

## Raw downloads (`data/raw/`)

**`osm-needles-subset.json`** holds OpenStreetMap trail segments, campsites and trailheads, retrieved on 2026-12-18. The OSM snapshot timestamp is stored in the file.

The Overpass query used the bounding box 38.08 to 38.17 N, 109.92 to 109.78 W:

```
[out:json];
(way["highway"~"path|footway"](38.08,-109.92,38.17,-109.78);
 node["tourism"~"camp_site|camp_pitch"](38.08,-109.92,38.17,-109.78);
 node["highway"="trailhead"](38.08,-109.92,38.17,-109.78););
out body geom;
```

From the 33 ways returned, I curated 9 segments:
- Ways were split only at OSM nodes shared between ways. Shared nodes are how OSM records a real connection, so crossing lines alone never create a junction.
- Where the third trail at a junction is outside the subset (Devils Kitchen, Wooden Shoe Canyon), the two pieces on either side were merged, so every remaining junction is a real choice point.
- Geometry is kept at full OSM resolution, rounded to 6 decimal places. It was transferred with per-segment checksums.

**`usgs-elevation-samples.json`** holds elevations every ~50 m along each segment. They come from the USGS Elevation Point Query Service (`epqs.nationalmap.gov/v1/json`, 3DEP, 1 m lidar resolution, meters). Junction elevations match exactly across the segments that meet there.

## Processing

`npm run data` runs `scripts/build-trail-network.mjs`, which:
- assigns the hand-checked junction names (in `NODE_INFO`)
- recomputes segment lengths from the geometry and checks them against the elevation sample distances
- fails if any junction joins fewer than three segment ends
- keeps designated backpacking sites (CP, EC and BS) within 450 m of the network

## Outputs

- `needles-trail-network.json`: nodes, segments and campsites, imported by the app
- `needles-campsites.json`: the campsite list
- `needles-trails.geojson`: the curated segments, viewable in any GIS tool

## Licensing

- Trail data: © OpenStreetMap contributors, ODbL. These derived files are shared under the same license.
- Elevations: USGS, public domain.

## Notes

- The NPS Public Trails service (`NPS_Public_Trails/MapServer/0`) returned 0 features for `UNITCODE='CANY'`, so it could not be used.
- Cross-check against the official NPS map: https://www.nps.gov/cany/planyourvisit/upload/NeedlesTrailsandRoads2026_with-Davis-Road-Setback-update.pdf
