#!/usr/bin/env node
/**
 * Builds the trail network used by the app from the raw downloads in
 * data/raw/. Run with: npm run data
 *
 * Inputs (see data/README.md for how they were retrieved):
 *   data/raw/osm-needles-network.json     OpenStreetMap trail segments split at junctions, named nodes,
 *                                         campsites and springs
 *   data/raw/usgs-elevation-samples.json  USGS 3DEP elevations sampled about every 50 m along each segment
 *   data/raw/osm-rivers.json              Colorado and Green River centerlines, for orientation on the maps
 *
 * Outputs:
 *   data/needles-trails.geojson        trail segments as GeoJSON (for inspection in any GIS tool)
 *   data/needles-campsites.json        designated backpacking sites near the network
 *   data/needles-trail-network.json    nodes, segments, campsites and springs, imported by the app
 */
import { readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(readFileSync("data/raw/osm-needles-network.json", "utf8"));
const elevation = JSON.parse(readFileSync("data/raw/usgs-elevation-samples.json", "utf8"));
const riverData = JSON.parse(readFileSync("data/raw/osm-rivers.json", "utf8"));

/** Designated backpacking sites (two letters and a number, such as CP3) within this distance of a trail. */
const MAX_CAMPSITE_OFFSET_M = 450;
const BACKCOUNTRY_SITE = /^[A-Z]{2}\d$/;
/** Named springs within this distance of a trail are shown on the maps. */
const MAX_SPRING_OFFSET_M = 600;

const R = 6371008.8;
const rad = (d) => (d * Math.PI) / 180;
const hav = (a, b) => {
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const round = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

const nodeIds = new Set(raw.nodes.map((n) => n.id));

const segments = raw.segments.map((s) => {
  if (!nodeIds.has(s.from) || !nodeIds.has(s.to)) throw new Error(`Segment ${s.id} ends at an unknown node`);
  const geometry = s.geometry;
  let length = 0;
  for (let i = 1; i < geometry.length; i++) length += hav(geometry[i - 1], geometry[i]);
  const elev = elevation.segments[s.id];
  if (!elev || elev.length < 2) throw new Error(`Missing elevation samples for ${s.id}`);
  // Samples are evenly spaced along the segment, first point to last.
  const samples = elev.map((e, k) => [round((length * k) / (elev.length - 1), 1), round(e, 1)]);
  return {
    id: s.id,
    name: s.name,
    osmWays: s.osmWays,
    from: s.from,
    to: s.to,
    lengthM: round(length, 1),
    geometry: geometry.map(([lat, lon]) => [round(lat, 6), round(lon, 6)]),
    samples,
  };
});

// Segment ends must sit on their nodes, every node must be used, and junctions must join three or more segment ends.
const degree = {};
const nodeById = Object.fromEntries(raw.nodes.map((n) => [n.id, n]));
for (const s of segments) {
  for (const [id, p] of [
    [s.from, s.geometry[0]],
    [s.to, s.geometry.at(-1)],
  ]) {
    degree[id] = (degree[id] ?? 0) + 1;
    const n = nodeById[id];
    if (hav([n.lat, n.lon], p) > 1) throw new Error(`Segment ${s.id} does not end on node ${id}`);
  }
}
for (const n of raw.nodes) {
  if (!degree[n.id]) throw new Error(`Node ${n.id} is not used by any segment`);
  if (n.kind === "junction" && degree[n.id] < 3) throw new Error(`Junction ${n.id} only has ${degree[n.id]} segment ends`);
}

const nodes = raw.nodes.map(({ id, kind, name, osmNode, lat, lon }) => ({ id, kind, name, osmNode, lat, lon }));

const nearest = (lat, lon) => {
  let best = { d: Infinity, seg: null };
  for (const s of segments)
    for (const p of s.geometry) {
      const d = hav(p, [lat, lon]);
      if (d < best.d) best = { d, seg: s };
    }
  return best;
};

const campsites = raw.campsites
  .filter((c) => BACKCOUNTRY_SITE.test(c.name))
  .map((c) => {
    const near = nearest(c.lat, c.lon);
    return {
      id: c.name.toLowerCase(),
      name: c.name,
      area: `Off the ${near.seg.name.replace(/ \(.*\)$/, "").split(" and ")[0]}`,
      osmNode: c.osm,
      lat: c.lat,
      lon: c.lon,
      nearestTrailM: Math.round(near.d),
    };
  })
  .filter((c) => c.nearestTrailM <= MAX_CAMPSITE_OFFSET_M)
  .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));

const springs = raw.springs
  .map((s) => ({ ...s, nearestTrailM: Math.round(nearest(s.lat, s.lon).d) }))
  .filter((s) => s.nearestTrailM <= MAX_SPRING_OFFSET_M);

const rivers = riverData.rivers.map(({ name, osmWay, geometry }) => ({ name, osmWay, geometry }));

const sources = {
  trails:
    "OpenStreetMap contributors, via the Overpass API. Data © OpenStreetMap contributors, available under the Open Database License (ODbL).",
  osmSnapshot: raw.osmTimestamp,
  elevation:
    "U.S. Geological Survey 3D Elevation Program (3DEP), via the Elevation Point Query Service. Public domain.",
  elevationResolutionM: elevation.resolutionM,
  note: "The NPS Public Trails service returned no features for Canyonlands (UNITCODE 'CANY'), so OpenStreetMap is the trail source. Cross-check against the official NPS Needles District Trails and Roads map.",
};

writeFileSync("data/needles-trail-network.json", JSON.stringify({ sources, nodes, segments, campsites, springs, rivers }) + "\n");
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

console.log(
  `Wrote ${nodes.length} nodes, ${segments.length} segments, ${campsites.length} campsites, ${springs.length} springs, ${rivers.length} river lines.`,
);
