import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildContours,
  contourLevels,
  countContourCrossings,
  profileCrossings,
  sampleLine,
  traceContour,
  type ElevationFn,
} from "./terrain.ts";
import { planWater, tripDays, LB_PER_LITER } from "./water.ts";
import { elevationChange, haversineMeters, planningHours, trackStats, M_PER_MILE, type TrackPoint } from "./geo.ts";

const cone: ElevationFn = (x, y) => 100 - Math.hypot(x - 50, y - 50);

test("contourLevels returns multiples of the interval inside the range", () => {
  assert.deepEqual(contourLevels(5000, 5130, 40), [5040, 5080, 5120]);
  assert.deepEqual(contourLevels(4990, 5000, 40), []);
});

test("traced contour points lie on the requested elevation", () => {
  const segments = traceContour(cone, { width: 100, height: 100 }, 80, 2);
  assert.ok(segments.length > 20);
  for (const [a, b] of segments) {
    // A cone is linear in radius, so interpolated points sit on the level within a small tolerance.
    assert.ok(Math.abs(cone(a.x, a.y) - 80) < 0.5);
    assert.ok(Math.abs(cone(b.x, b.y) - 80) < 0.5);
  }
});

test("a cone produces evenly spaced closed contours", () => {
  const lines = buildContours(cone, { width: 100, height: 100 }, 10, 2);
  assert.deepEqual(
    lines.map((l) => l.level),
    [30, 40, 50, 60, 70, 80, 90],
  );
});

test("profile crossings find both sides of a hill", () => {
  const samples = sampleLine(cone, { x: 0, y: 50 }, { x: 100, y: 50 }, 400);
  const xs = profileCrossings(samples, 80);
  assert.equal(xs.length, 2);
  assert.ok(Math.abs(xs[0] - 30) < 0.5 && Math.abs(xs[1] - 70) < 0.5);
});

test("counting crossings over a summit counts each line twice", () => {
  const samples = sampleLine(cone, { x: 0, y: 50 }, { x: 100, y: 50 }, 400);
  // From 50 ft at the edge to the 100 ft top and back: levels 60-100 going up, 60-90 coming down.
  assert.equal(countContourCrossings(samples, 10), 9 + 1);
});

test("water plan follows the NPS 4 L per person per day minimum", () => {
  assert.equal(tripDays(1), 2);
  const plan = planWater({ nights: 1, people: 2, litersPerPersonPerDay: 4 });
  assert.equal(plan.litersPerPerson, 8);
  assert.equal(plan.litersForGroup, 16);
  assert.ok(Math.abs(plan.poundsPerPerson - 8 * LB_PER_LITER) < 1e-9);
  assert.equal(plan.belowNpsMinimum, false);
  assert.equal(planWater({ nights: 1, people: 1, litersPerPersonPerDay: 3 }).belowNpsMinimum, true);
});

test("haversine distance matches a known value", () => {
  // One degree of latitude is about 111.2 km.
  assert.ok(Math.abs(haversineMeters([38, -109.85], [39, -109.85]) - 111195) < 100);
});

test("elevation change ignores small GPS noise", () => {
  const noisy = [0, 1, 0, 1, 0, 10, 9, 10, 20].map((e, i) => ({ distanceM: i, elevationM: e }));
  const { gainM, lossM } = elevationChange(noisy, 3);
  assert.equal(gainM, 20);
  assert.equal(lossM, 0);
});

test("track stats and NPS planning pace", () => {
  const track: TrackPoint[] = [
    [38.1, -109.85, 1500],
    [38.11, -109.85, 1550],
    [38.12, -109.85, 1520],
  ];
  const stats = trackStats(track);
  assert.ok(Math.abs(stats.distanceM - 2224) < 5);
  assert.equal(stats.gainM, 50);
  assert.equal(stats.lossM, 30);
  assert.equal(planningHours(2 * M_PER_MILE), 1);
});
