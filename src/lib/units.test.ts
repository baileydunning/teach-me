import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDistance, formatElevation, formatWeight } from "./units.ts";

test("distances format in miles or kilometers", () => {
  assert.equal(formatDistance(3894.9, "imperial"), "2.4 mi");
  assert.equal(formatDistance(3894.9, "metric"), "3.9 km");
});

test("elevations format in feet or meters", () => {
  assert.equal(formatElevation(378, "imperial"), "1,240 ft");
  assert.equal(formatElevation(378, "metric"), "378 m");
});

test("weights format in pounds or kilograms", () => {
  assert.equal(formatWeight(17.6, "imperial"), "17.6 lb");
  assert.equal(formatWeight(17.6, "metric"), "8.0 kg");
});
