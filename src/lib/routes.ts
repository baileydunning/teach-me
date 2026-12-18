/**
 * Route building on a real trail graph. Nodes are trailheads, junctions and
 * trail ends; edges are trail segments with geometry and elevation samples.
 * A route is an ordered list of steps; each step walks one segment in a
 * direction. Every function here is pure so it can be tested without React.
 */

import { haversineMeters } from "./geo.ts";

export type NodeKind = "trailhead" | "junction" | "trail-end";

export type TrailNode = {
  id: string;
  kind: NodeKind;
  name: string;
  lat: number;
  lon: number;
};

/** [distance from the segment's `from` node in meters, elevation in meters] */
export type ElevationSample = [number, number];

export type TrailSegment = {
  id: string;
  name: string;
  from: string;
  to: string;
  lengthM: number;
  /** [lat, lon] pairs from `from` to `to`. */
  geometry: [number, number][];
  /** Ordered from `from` to `to`. */
  samples: ElevationSample[];
};

export type Campsite = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

export type TrailNetwork = {
  nodes: TrailNode[];
  segments: TrailSegment[];
  campsites: Campsite[];
};

export type RouteStep = { segmentId: string; reversed: boolean };
export type Route = { start: string; steps: RouteStep[] };

export type RouteOption = { segment: TrailSegment; reversed: boolean; toNode: string };

export function nodeById(network: TrailNetwork, id: string): TrailNode {
  const node = network.nodes.find((n) => n.id === id);
  if (!node) throw new Error(`Unknown node ${id}`);
  return node;
}

export function segmentById(network: TrailNetwork, id: string): TrailSegment {
  const segment = network.segments.find((s) => s.id === id);
  if (!segment) throw new Error(`Unknown segment ${id}`);
  return segment;
}

/** The node the route currently ends at. */
export function routeEnd(network: TrailNetwork, route: Route): string {
  let at = route.start;
  for (const step of route.steps) {
    const seg = segmentById(network, step.segmentId);
    const [from, to] = step.reversed ? [seg.to, seg.from] : [seg.from, seg.to];
    if (from !== at) throw new Error(`Step ${seg.id} does not start at ${at}`);
    at = to;
  }
  return at;
}

/** Segments that can be walked next from a node, in either direction. */
export function optionsFrom(network: TrailNetwork, nodeId: string): RouteOption[] {
  return network.segments.flatMap((segment) => {
    const options: RouteOption[] = [];
    if (segment.from === nodeId) options.push({ segment, reversed: false, toNode: segment.to });
    // A loop that starts and ends at the same node is offered once.
    if (segment.to === nodeId && segment.from !== nodeId) options.push({ segment, reversed: true, toNode: segment.from });
    return options;
  });
}

/** Adds a step only if it connects to the current end of the route. */
export function extendRoute(network: TrailNetwork, route: Route, segmentId: string): Route {
  const end = routeEnd(network, route);
  const seg = segmentById(network, segmentId);
  if (seg.from === end) return { ...route, steps: [...route.steps, { segmentId, reversed: false }] };
  if (seg.to === end) return { ...route, steps: [...route.steps, { segmentId, reversed: true }] };
  throw new Error(`Segment ${segmentId} is not connected to ${end}`);
}

export function undoStep(route: Route): Route {
  return { ...route, steps: route.steps.slice(0, -1) };
}

/** Elevation samples for one step, flipped when the segment is walked backward. */
export function stepSamples(seg: TrailSegment, reversed: boolean): ElevationSample[] {
  if (!reversed) return seg.samples;
  return [...seg.samples].reverse().map(([d, e]) => [seg.lengthM - d, e]);
}

export function stepGeometry(seg: TrailSegment, reversed: boolean): [number, number][] {
  return reversed ? [...seg.geometry].reverse() : seg.geometry;
}

/** Whole-route elevation profile with cumulative distance. */
export function routeProfile(network: TrailNetwork, route: Route): ElevationSample[] {
  const out: ElevationSample[] = [];
  let offset = 0;
  route.steps.forEach((step, i) => {
    const seg = segmentById(network, step.segmentId);
    const samples = stepSamples(seg, step.reversed);
    (i === 0 ? samples : samples.slice(1)).forEach(([d, e]) => out.push([offset + d, e]));
    offset += seg.lengthM;
  });
  return out;
}

export type RouteStats = {
  distanceM: number;
  gainM: number;
  lossM: number;
  minElevationM: number;
  maxElevationM: number;
  /** Steepest average grade over any ~150 m stretch, as a fraction (0.1 = 10%). */
  steepestGrade: number;
};

/** Gain and loss with a small hysteresis so sample noise is not counted as climbing. */
export function climbAndDescent(profile: ElevationSample[], thresholdM = 2): { gainM: number; lossM: number } {
  if (!profile.length) return { gainM: 0, lossM: 0 };
  let gainM = 0;
  let lossM = 0;
  let anchor = profile[0][1];
  for (const [, e] of profile) {
    const d = e - anchor;
    if (d >= thresholdM) {
      gainM += d;
      anchor = e;
    } else if (d <= -thresholdM) {
      lossM -= d;
      anchor = e;
    }
  }
  return { gainM, lossM };
}

export function steepestGrade(profile: ElevationSample[], windowM = 150): number {
  let best = 0;
  let j = 0;
  for (let i = 0; i < profile.length; i++) {
    while (j < profile.length - 1 && profile[j][0] - profile[i][0] < windowM) j++;
    const run = profile[j][0] - profile[i][0];
    if (run >= windowM * 0.8) best = Math.max(best, Math.abs(profile[j][1] - profile[i][1]) / run);
  }
  return best;
}

export function routeStats(network: TrailNetwork, route: Route): RouteStats {
  const profile = routeProfile(network, route);
  const { gainM, lossM } = climbAndDescent(profile);
  const elevations = profile.map(([, e]) => e);
  return {
    distanceM: route.steps.reduce((sum, s) => sum + segmentById(network, s.segmentId).lengthM, 0),
    gainM,
    lossM,
    minElevationM: elevations.length ? Math.min(...elevations) : 0,
    maxElevationM: elevations.length ? Math.max(...elevations) : 0,
    steepestGrade: steepestGrade(profile),
  };
}

/** A route that ends back at a trailhead can be walked as a complete trip. */
export function endsAtTrailhead(network: TrailNetwork, route: Route): boolean {
  if (!route.steps.length) return false;
  return nodeById(network, routeEnd(network, route)).kind === "trailhead";
}

export type RouteShape = "loop" | "lollipop" | "out-and-back" | "one-way" | "partial";

/**
 * loop: no trail walked twice. out-and-back: every trail walked twice.
 * lollipop: an out-and-back stem with a loop at the far end.
 */
export function routeShape(network: TrailNetwork, route: Route): RouteShape {
  if (!endsAtTrailhead(network, route)) return "partial";
  const end = routeEnd(network, route);
  if (end !== route.start) return "one-way";
  const counts = new Map<string, number>();
  for (const s of route.steps) counts.set(s.segmentId, (counts.get(s.segmentId) ?? 0) + 1);
  const values = [...counts.values()];
  if (values.every((c) => c === 1)) return "loop";
  if (values.every((c) => c >= 2)) return "out-and-back";
  return "lollipop";
}

export type CampsiteOnRoute = {
  campsite: Campsite;
  /** Distance along the route to the closest point to the campsite. */
  alongRouteM: number;
  /** Straight-line distance from that point on the trail to the campsite. */
  offTrailM: number;
};

/**
 * Campsites near a route. A designated site is "on" a route when the trail
 * passes within `maxOffTrailM`; the first pass is used for the distance.
 */
export function campsitesAlongRoute(network: TrailNetwork, route: Route, maxOffTrailM = 400): CampsiteOnRoute[] {
  const points: { d: number; lat: number; lon: number }[] = [];
  let offset = 0;
  for (const step of route.steps) {
    const seg = segmentById(network, step.segmentId);
    const geom = stepGeometry(seg, step.reversed);
    let d = 0;
    geom.forEach((p, i) => {
      if (i > 0) d += haversineMeters(geom[i - 1], p);
      points.push({ d: offset + d, lat: p[0], lon: p[1] });
    });
    offset += seg.lengthM;
  }

  return network.campsites
    .map((campsite) => {
      let best = { alongRouteM: 0, offTrailM: Infinity };
      for (const p of points) {
        const off = haversineMeters([p.lat, p.lon], [campsite.lat, campsite.lon]);
        if (off < best.offTrailM - 1) best = { alongRouteM: p.d, offTrailM: off };
      }
      return { campsite, ...best };
    })
    .filter((c) => c.offTrailM <= maxOffTrailM)
    .sort((a, b) => a.alongRouteM - b.alongRouteM);
}
