import { haversineMeters } from "./geo.ts";
import { climbAndDescent, stepGeometry, type TrailSegment } from "./routes.ts";

export type TerrainCharacter = "climb" | "descend" | "rolling" | "flat";

export const terrainCharacterLabel: Record<TerrainCharacter, string> = {
  climb: "Mostly climbing",
  descend: "Mostly descending",
  rolling: "Up and down",
  flat: "Fairly flat",
};

/**
 * Classify a segment walked in one direction from its real elevation samples.
 * Thresholds are in meters of gain or loss over the whole segment.
 */
export function terrainCharacter(seg: TrailSegment, reversed: boolean): TerrainCharacter {
  const { gainM, lossM } = directionalChange(seg, reversed);
  if (gainM < 20 && lossM < 20) return "flat";
  if (gainM >= 2 * lossM) return "climb";
  if (lossM >= 2 * gainM) return "descend";
  return "rolling";
}

/**
 * Gain and loss for a segment in the direction walked. Measured once in the
 * stored direction and swapped when reversed, so the same trail always reads
 * the same both ways.
 */
export function directionalChange(seg: TrailSegment, reversed: boolean): { gainM: number; lossM: number } {
  const { gainM, lossM } = climbAndDescent(seg.samples);
  return reversed ? { gainM: lossM, lossM: gainM } : { gainM, lossM };
}

/** Named points (campsites, springs) within `maxM` of a segment's line. */
export function pointsNear<T extends { lat: number; lon: number }>(seg: TrailSegment, points: T[], maxM: number): T[] {
  return points.filter((p) => stepGeometry(seg, false).some((g) => haversineMeters(g, [p.lat, p.lon]) <= maxM));
}
