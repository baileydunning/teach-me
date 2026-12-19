/**
 * Pure helpers for real GPS tracks: distance, elevation gain and loss, and
 * elevation profiles. Tracks come from GPX files converted by
 * scripts/build-trails.mjs.
 */

/** [latitude, longitude, elevation in meters] */
export type TrackPoint = [number, number, number];

const EARTH_RADIUS_M = 6371008.8;
export const M_PER_MILE = 1609.344;
export const FT_PER_M = 3.28084;

export function haversineMeters(a: [number, number], b: [number, number]): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export type ProfilePoint = { distanceM: number; elevationM: number };

export function trackProfile(points: TrackPoint[]): ProfilePoint[] {
  let distance = 0;
  return points.map((p, i) => {
    if (i > 0) distance += haversineMeters([points[i - 1][0], points[i - 1][1]], [p[0], p[1]]);
    return { distanceM: distance, elevationM: p[2] };
  });
}

/**
 * Total climb and descent. GPS and DEM elevations are noisy, so small wiggles
 * below `thresholdM` are ignored (a common hysteresis approach); without this,
 * gain is badly overstated.
 */
export function elevationChange(profile: ProfilePoint[], thresholdM = 3): { gainM: number; lossM: number } {
  if (profile.length === 0) return { gainM: 0, lossM: 0 };
  let gain = 0;
  let loss = 0;
  let anchor = profile[0].elevationM;
  for (const { elevationM } of profile) {
    const d = elevationM - anchor;
    if (d >= thresholdM) {
      gain += d;
      anchor = elevationM;
    } else if (d <= -thresholdM) {
      loss -= d;
      anchor = elevationM;
    }
  }
  return { gainM: gain, lossM: loss };
}

export type TrackStats = {
  distanceM: number;
  gainM: number;
  lossM: number;
  minElevationM: number;
  maxElevationM: number;
};

export function trackStats(points: TrackPoint[]): TrackStats {
  const profile = trackProfile(points);
  const { gainM, lossM } = elevationChange(profile);
  const elevations = points.map((p) => p[2]);
  return {
    distanceM: profile.length ? profile[profile.length - 1].distanceM : 0,
    gainM,
    lossM,
    minElevationM: Math.min(...elevations),
    maxElevationM: Math.max(...elevations),
  };
}

/** NPS asks backpackers in Canyonlands to expect no more than 2 mph. */
export const NPS_PLANNING_MPH = 2;

export function planningHours(distanceM: number, mph = NPS_PLANNING_MPH): number {
  return distanceM / M_PER_MILE / mph;
}

/** Distance from a point to the nearest point on a track. */
export function distanceToTrackM(point: [number, number], track: TrackPoint[]): number {
  let best = Infinity;
  for (const p of track) best = Math.min(best, haversineMeters(point, [p[0], p[1]]));
  return best;
}

export const formatMiles = (m: number) => `${(m / M_PER_MILE).toFixed(1)} mi`;
export const formatFeetFromM = (m: number) => `${Math.round(m * FT_PER_M).toLocaleString("en-US")} ft`;
export function formatHours(h: number): string {
  const whole = Math.floor(h);
  const minutes = Math.round((h - whole) * 60);
  if (minutes === 60) return `${whole + 1} hr`;
  if (whole === 0) return `${minutes} min`;
  return minutes ? `${whole} hr ${minutes} min` : `${whole} hr`;
}
