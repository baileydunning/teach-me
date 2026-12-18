#!/usr/bin/env node
/**
 * Builds the compact trail network used by the app from the raw downloads in
 * data/raw/. Run with: npm run data
 *
 * Inputs (see data/README.md for how they were retrieved):
 *   data/raw/osm-needles-subset.json   OpenStreetMap trail segments, junction node IDs, campsites, trailheads
 *   data/raw/usgs-elevation-samples.json  USGS 3DEP elevations sampled every ~50 m along each segment
 *
 * Outputs:
 *   data/needles-trails.geojson        curated trail segments as GeoJSON (for inspection in any GIS tool)
 *   data/needles-campsites.json        designated backpacking sites near the curated network
 *   data/needles-trail-network.json    nodes + segments + campsites, imported by the app
 */
import { readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(readFileSync("data/raw/osm-needles-subset.json", "utf8"));
const elevation = JSON.parse(readFileSync("data/raw/usgs-elevation-samples.json", "utf8"));

/**
 * Manually curated node names. Connectivity comes from shared OSM node IDs
 * (two ways only connect where they share a node), not from lines crossing.
 * Each junction below was checked: its segments start or end on that exact node.
 */
const NODE_INFO = {
  83698324: { id: "elephant-hill-th", kind: "trailhead", name: "Elephant Hill Trailhead" },
  759307342: { id: "salt-flat-th", kind: "trailhead", name: "Salt Flat Trailhead (formerly Squaw Flat)" },
  298467684: { id: "jct-north-connector", kind: "junction", name: "Chesler Park Trail and North Connector junction" },
  298467720: { id: "jct-elephant-north", kind: "junction", name: "Chesler Park Trail and Elephant Canyon junction (north)" },
  298467754: { id: "jct-south-connector", kind: "junction", name: "Elephant Canyon and South Connector junction" },
  5233164247: { id: "jct-elephant-south", kind: "junction", name: "Chesler Park Trail and Elephant Canyon junction (south)" },
  2291854952: { id: "jct-big-spring", kind: "junction", name: "Big Spring Canyon and North Connector junction" },
  298467916: { id: "druid-arch-end", kind: "trail-end", name: "Elephant Canyon trail end, below Druid Arch" },
};

/** Designated backpacking sites to offer; must be within this distance of the network. */
const MAX_CAMPSITE_OFFSET_M = 450;
const CAMPSITE_PREFIXES = ["CP", "EC", "BS"];
const CAMPSITE_AREAS = { CP: "Chesler Park", EC: "Elephant Canyon", BS: "Big Spring Canyon" };

const R = 6371008.8;
const rad = (d) => (d * Math.PI) / 180;
const hav = (a, b) => {
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const round = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

const nodeIdFor = (osmId) => {
  const info = NODE_INFO[osmId];
  if (!info) throw new Error(`Segment endpoint ${osmId} has no curated node entry`);
  return info.id;
};

const segments = raw.segments.map((s) => {
  const geometry = s.geometry;
  let length = 0;
  for (let i = 1; i < geometry.length; i++) length += hav(geometry[i - 1], geometry[i]);
  const samples = elevation.segments[s.id];
  if (!samples || samples.length < 2) throw new Error(`Missing elevation samples for ${s.id}`);
  if (Math.abs(samples.at(-1)[0] - length) > 1) throw new Error(`Sample distances for ${s.id} do not match its length`);
  return {
    id: s.id,
    name: s.name,
    osmWays: s.osmWays,
    from: nodeIdFor(s.from),
    to: nodeIdFor(s.to),
    lengthM: round(length, 1),
    geometry: geometry.map(([lat, lon]) => [round(lat, 6), round(lon, 6)]),
    samples: samples.map(([d, e]) => [round(d, 1), round(e, 1)]),
  };
});

// Every curated node must be used, and every junction must join at least three segment ends.
const degree = {};
for (const s of segments) for (const n of [s.from, s.to]) degree[n] = (degree[n] ?? 0) + 1;
for (const info of Object.values(NODE_INFO)) {
  if (!degree[info.id]) throw new Error(`Node ${info.id} is not used by any segment`);
  if (info.kind === "junction" && degree[info.id] < 3) throw new Error(`Junction ${info.id} only has ${degree[info.id]} segment ends`);
}

const nodes = Object.entries(NODE_INFO).map(([osm, info]) => {
  const seg = segments.find((s) => s.from === info.id) ?? segments.find((s) => s.to === info.id);
  const [lat, lon] = seg.from === info.id ? seg.geometry[0] : seg.geometry.at(-1);
  return { ...info, osmNode: Number(osm), lat, lon };
});

const allPoints = segments.flatMap((s) => s.geometry);
const campsites = raw.campsites
  .filter((c) => CAMPSITE_PREFIXES.some((p) => c.name.startsWith(p)))
  .map((c) => ({
    id: c.name.toLowerCase(),
    name: c.name,
    area: CAMPSITE_AREAS[c.name.slice(0, 2)],
    osmNode: c.osm,
    lat: c.lat,
    lon: c.lon,
    nearestTrailM: Math.round(Math.min(...allPoints.map((p) => hav(p, [c.lat, c.lon])))),
  }))
  .filter((c) => c.nearestTrailM <= MAX_CAMPSITE_OFFSET_M)
  .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));

const sources = {
  trails:
    "OpenStreetMap contributors, via the Overpass API. Data © OpenStreetMap contributors, available under the Open Database License (ODbL).",
  osmSnapshot: raw.osmTimestamp,
  elevation:
    "U.S. Geological Survey 3D Elevation Program (3DEP), via the Elevation Point Query Service. Public domain.",
  elevationResolutionM: elevation.resolutionM,
  note: "The NPS Public Trails service returned no features for Canyonlands (UNITCODE 'CANY'), so OpenStreetMap is the trail source. Cross-check against the official NPS Needles District Trails and Roads map.",
};

writeFileSync("data/needles-trail-network.json", JSON.stringify({ sources, nodes, segments, campsites }) + "\n");
writeFileSync("data/needles-campsites.json", JSON.stringify({ sources, campsites }, null, 2) + "\n");
writeFileSync(
  "data/needles-trails.geojson",
  JSON.stringify(
    {
      type: "FeatureCollection",
      properties: sources,
      features: segments.map((s) => ({
        type: "Feature",
        properties: { id: s.id, name: s.name, from: s.from, to: s.to, lengthM: s.lengthM, osmWays: s.osmWays },
        geometry: { type: "LineString", coordinates: s.geometry.map(([lat, lon]) => [lon, lat]) },
      })),
    },
    null,
    1,
  ) + "\n",
);

console.log(`Wrote ${nodes.length} nodes, ${segments.length} segments, ${campsites.length} campsites.`);
