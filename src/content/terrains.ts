import { gaussian, type ElevationFn, type Point, type Size } from "@/lib/terrain";

/** Contour interval used by every simplified diagram, in feet. */
export const CONTOUR_INTERVAL_FT = 40;

/* ------------------------------------------------------------------ */
/* Lesson 1: a fictional sandstone dome, gentler to the west.          */
/* ------------------------------------------------------------------ */

export const domeSize: Size = { width: 400, height: 240 };
export const DOME_BASE_FT = 5000;
export const DOME_RELIEF_FT = 280;
const domeCentre = { x: 210, y: 120 };

export const dome: ElevationFn = (x, y) => {
  const dx = x - domeCentre.x;
  const sx = dx < 0 ? 125 : 72; // west side is gentler than east
  return DOME_BASE_FT + DOME_RELIEF_FT * Math.exp(-((dx / sx) ** 2 + ((y - domeCentre.y) / 80) ** 2));
};

/** The side profile is a west-to-east slice through the top of the dome. */
export const domeProfileLine: [Point, Point] = [
  { x: 0, y: domeCentre.y },
  { x: domeSize.width, y: domeCentre.y },
];

/* ------------------------------------------------------------------ */
/* Lesson 3: three small landform studies.                             */
/* ------------------------------------------------------------------ */

export const featureSize: Size = { width: 300, height: 220 };

/** A knob: elevation rises toward one central high point. */
export const summitTerrain: ElevationFn = (x, y) => 5000 + 260 * gaussian(x, y, 150, 110, 70, 58);

/**
 * A canyon draining toward the bottom of the frame. Ground rises toward the top
 * and away from the canyon floor at x = 150, so contours bend into Vs that point
 * up-canyon.
 */
export const canyonTerrain: ElevationFn = (x, y) =>
  5000 + 1.1 * (featureSize.height - y) + 2.2 * Math.sqrt((x - 150) ** 2 + 60);

/** A saddle: the low point on a ridge between two higher knobs. */
export const saddleTerrain: ElevationFn = (x, y) =>
  5000 + 230 * gaussian(x, y, 70, 110, 55, 70) + 230 * gaussian(x, y, 230, 110, 55, 70);
