/**
 * Pure terrain helpers shared by every SVG diagram in the tutorial.
 *
 * Each diagram is driven by an elevation function `(x, y) => feet` defined in
 * SVG units. Contours are traced from that function with marching squares, and
 * side profiles are sampled from the same function, so the overhead map and
 * the profile can never disagree with each other.
 */

export type Point = { x: number; y: number };
export type ElevationFn = (x: number, y: number) => number;
export type Size = { width: number; height: number };
export type Segment = [Point, Point];

/** Contour elevations that fall strictly inside [min, max], on multiples of `interval`. */
export function contourLevels(min: number, max: number, interval: number): number[] {
  const levels: number[] = [];
  const first = Math.floor(min / interval) * interval + interval;
  for (let level = first; level < max; level += interval) levels.push(level);
  return levels;
}

/** USGS-style index contours: every fifth line is drawn heavier. */
export function isIndexContour(level: number, interval: number): boolean {
  return Math.round(level / interval) % 5 === 0;
}

/** Elevation range of a function over a grid, used to pick contour levels. */
export function elevationRange(fn: ElevationFn, size: Size, cell = 4): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let y = 0; y <= size.height; y += cell) {
    for (let x = 0; x <= size.width; x += cell) {
      const h = fn(x, y);
      if (h < min) min = h;
      if (h > max) max = h;
    }
  }
  return [min, max];
}

function lerp(a: Point, b: Point, va: number, vb: number, level: number): Point {
  const t = va === vb ? 0.5 : (level - va) / (vb - va);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/**
 * Marching squares. Returns unjoined line segments for one contour level.
 * Ambiguous cells (two diagonal corners above the level) are resolved with the
 * value at the cell centre, which keeps saddles drawn correctly.
 */
export function traceContour(fn: ElevationFn, size: Size, level: number, cell = 4): Segment[] {
  const cols = Math.ceil(size.width / cell);
  const rows = Math.ceil(size.height / cell);
  const values: number[][] = [];
  for (let j = 0; j <= rows; j++) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i++) row.push(fn(Math.min(i * cell, size.width), Math.min(j * cell, size.height)));
    values.push(row);
  }

  const segments: Segment[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x0 = i * cell;
      const y0 = j * cell;
      const x1 = Math.min(x0 + cell, size.width);
      const y1 = Math.min(y0 + cell, size.height);
      const tl = values[j][i];
      const tr = values[j][i + 1];
      const br = values[j + 1][i + 1];
      const bl = values[j + 1][i];

      const pTL = { x: x0, y: y0 };
      const pTR = { x: x1, y: y0 };
      const pBR = { x: x1, y: y1 };
      const pBL = { x: x0, y: y1 };

      const edges: Record<"T" | "R" | "B" | "L", Point | null> = {
        T: tl >= level !== tr >= level ? lerp(pTL, pTR, tl, tr, level) : null,
        R: tr >= level !== br >= level ? lerp(pTR, pBR, tr, br, level) : null,
        B: bl >= level !== br >= level ? lerp(pBL, pBR, bl, br, level) : null,
        L: tl >= level !== bl >= level ? lerp(pTL, pBL, tl, bl, level) : null,
      };
      const crossed = (Object.keys(edges) as Array<keyof typeof edges>).filter((k) => edges[k]);

      if (crossed.length === 2) {
        segments.push([edges[crossed[0]]!, edges[crossed[1]]!]);
      } else if (crossed.length === 4) {
        const centre = (tl + tr + br + bl) / 4;
        if (centre >= level === tl >= level) {
          segments.push([edges.T!, edges.R!], [edges.B!, edges.L!]);
        } else {
          segments.push([edges.T!, edges.L!], [edges.B!, edges.R!]);
        }
      }
    }
  }
  return segments;
}

/** SVG path data for a list of segments. */
export function segmentsToPath(segments: Segment[]): string {
  return segments
    .map(([a, b]) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`)
    .join("");
}

export type ContourLine = { level: number; path: string; index: boolean };

/** All contour lines for a terrain, ready to render. */
export function buildContours(fn: ElevationFn, size: Size, interval: number, cell = 4): ContourLine[] {
  const [min, max] = elevationRange(fn, size, cell);
  return contourLevels(min, max, interval).map((level) => ({
    level,
    path: segmentsToPath(traceContour(fn, size, level, cell)),
    index: isIndexContour(level, interval),
  }));
}

export type ProfileSample = { distance: number; elevation: number; point: Point };

/** Elevations sampled along a straight line from `from` to `to`. */
export function sampleLine(fn: ElevationFn, from: Point, to: Point, samples = 200): ProfileSample[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return Array.from({ length: samples + 1 }, (_, k) => {
    const t = k / samples;
    const point = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
    return { distance: length * t, elevation: fn(point.x, point.y), point };
  });
}

/** Elevations sampled along a polyline at a roughly even spacing. */
export function samplePath(fn: ElevationFn, path: Point[], step = 0.5): ProfileSample[] {
  const samples: ProfileSample[] = [];
  let travelled = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(1, Math.ceil(length / step));
    for (let k = i === 0 ? 0 : 1; k <= count; k++) {
      const t = k / count;
      const point = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      samples.push({ distance: travelled + length * t, elevation: fn(point.x, point.y), point });
    }
    travelled += length;
  }
  return samples;
}

/** Number of times a sampled path crosses a contour line. */
export function countContourCrossings(samples: ProfileSample[], interval: number): number {
  let crossings = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = Math.floor(samples[i - 1].elevation / interval);
    const b = Math.floor(samples[i].elevation / interval);
    crossings += Math.abs(b - a);
  }
  return crossings;
}

/** Total uphill and downhill along a sampled path, in the elevation units of the model. */
export function climbTotals(samples: ProfileSample[]): { up: number; down: number } {
  let up = 0;
  let down = 0;
  for (let i = 1; i < samples.length; i++) {
    const d = samples[i].elevation - samples[i - 1].elevation;
    if (d > 0) up += d;
    else down -= d;
  }
  return { up, down };
}

/**
 * Steepest rise over run found along a path, measured over a short window so
 * one noisy sample cannot dominate. Units: elevation units per map unit.
 */
export function steepestGradient(samples: ProfileSample[], window = 3): number {
  let steepest = 0;
  for (let i = 0; i < samples.length; i++) {
    let j = i;
    while (j < samples.length - 1 && samples[j].distance - samples[i].distance < window) j++;
    const run = samples[j].distance - samples[i].distance;
    if (run > 0) steepest = Math.max(steepest, Math.abs(samples[j].elevation - samples[i].elevation) / run);
  }
  return steepest;
}

/** Horizontal positions where a 1-D profile crosses a given elevation. */
export function profileCrossings(samples: ProfileSample[], level: number): number[] {
  const xs: number[] = [];
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    if (a.elevation >= level !== b.elevation >= level) {
      const t = (level - a.elevation) / (b.elevation - a.elevation);
      xs.push(a.distance + (b.distance - a.distance) * t);
    }
  }
  return xs;
}

/** Linear map from one range to another; handy for profile charts. */
export function scaleLinear(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  return (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

export function gaussian(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  return Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
}

export function smoothstep(edge0: number, edge1: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
