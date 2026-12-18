import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateChoices, roundedActual } from "./estimate.ts";

test("choices include the rounded real value and are distinct", () => {
  for (const [v, kind] of [
    [2.42, "distance"],
    [0.05, "distance"],
    [289, "elevation"],
    [21, "elevation"],
    [0, "elevation"],
  ] as const) {
    const c = estimateChoices(v, kind);
    assert.equal(c.length, 3);
    assert.equal(new Set(c).size, 3);
    assert.ok(c.includes(roundedActual(v, kind)));
    assert.ok(c.every((x) => x >= 0));
  }
});

test("distractors are far enough apart to tell by eye", () => {
  assert.deepEqual(estimateChoices(2.42, "distance"), [1.2, 2.4, 4.8]);
  assert.deepEqual(estimateChoices(289, "elevation"), [120, 290, 460]);
  assert.deepEqual(estimateChoices(21, "elevation"), [20, 120, 220]);
});
