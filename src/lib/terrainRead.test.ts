import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { TrailNetwork } from "./routes.ts";
import { directionalChange, pointsNear, terrainCharacter } from "./terrainRead.ts";

const network: TrailNetwork = JSON.parse(readFileSync(new URL("../../data/needles-trail-network.json", import.meta.url), "utf8"));
const opposite = { climb: "descend", descend: "climb", rolling: "rolling", flat: "flat" } as const;

test("every segment reads as the mirror image when walked backward", () => {
  for (const seg of network.segments) {
    assert.equal(terrainCharacter(seg, true), opposite[terrainCharacter(seg, false)], seg.id);
    const fwd = directionalChange(seg, false);
    const back = directionalChange(seg, true);
    assert.equal(fwd.gainM, back.lossM);
    assert.equal(fwd.lossM, back.gainM);
  }
});

test("the trail from Elephant Hill trailhead climbs", () => {
  const seg = network.segments.find((s) => s.id === "chesler-th-north")!;
  assert.equal(terrainCharacter(seg, false), "climb");
});

test("pointsNear finds a campsite beside its trail and ignores distant ones", () => {
  const seg = network.segments.find((s) => s.id === "chesler-north-ec")!;
  const near = pointsNear(seg, network.campsites, 450).map((c) => c.name);
  assert.ok(near.includes("EC1"));
  assert.ok(!near.includes("BS1"));
});
