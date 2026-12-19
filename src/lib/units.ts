/**
 * Unit formatting for the real-trip numbers (distances, climbs, water weight).
 * Lesson 1's diagrams and the USGS map contours stay in feet, as printed.
 */
export type Units = "imperial" | "metric";

export const M_PER_MILE = 1609.344;
export const FT_PER_M = 3.28084;
export const LB_PER_KG = 2.20462;

/** Distance from meters: "2.4 mi" or "3.9 km". */
export function formatDistance(m: number, units: Units): string {
  return units === "metric" ? `${(m / 1000).toFixed(1)} km` : `${(m / M_PER_MILE).toFixed(1)} mi`;
}

/** Elevation change from meters: "1,240 ft" or "378 m". */
export function formatElevation(m: number, units: Units): string {
  const v = units === "metric" ? Math.round(m) : Math.round(m * FT_PER_M);
  return `${v.toLocaleString("en-US")} ${units === "metric" ? "m" : "ft"}`;
}

/** Weight from pounds: "17.6 lb" or "8.0 kg". */
export function formatWeight(lb: number, units: Units): string {
  return units === "metric" ? `${(lb / LB_PER_KG).toFixed(1)} kg` : `${lb.toFixed(1)} lb`;
}

export const distanceUnit = (units: Units) => (units === "metric" ? "km" : "mi");
export const elevationUnit = (units: Units) => (units === "metric" ? "m" : "ft");

/** Meters into the display unit for distances (miles or kilometers). */
export const toDistanceUnit = (m: number, units: Units) => (units === "metric" ? m / 1000 : m / M_PER_MILE);
/** Meters into the display unit for elevation (feet or meters). */
export const toElevationUnit = (m: number, units: Units) => (units === "metric" ? m : m * FT_PER_M);

/** The 2 mph NPS planning pace, in the chosen units. */
export const paceLabel = (units: Units) => (units === "metric" ? "3.2 km/h" : "2 mph");
