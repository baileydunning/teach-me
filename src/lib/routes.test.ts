import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  campsitesAlongRoute,
  extendRoute,
  optionsFrom,
  routeEnd,
  routeProfile,
  routeShape,
  routeStats,
  stepSamples,
  undoStep,
  type Route,
  type TrailNetwork,
} from "./routes.ts";

const network: TrailNetwork = JSON.parse(readFileSync(new URL("../../data/needles-trail-network.json", import.meta.url), "utf8"));

const build = (start: string, ids: string[]): Route =>
  ids.reduce((r, id) => extendRoute(network, r, id), { start, steps: [] } as Route);

test("every segment connects two known nodes", () => {
  const ids = new Set(network.nodes.map((n) => n.id));
  for (const s of network.segments) {
    assert.ok(ids.has(s.from) && ids.has(s.to), s.id);
    assert.ok(s.samples.length >= 2);
    assert.ok(Math.abs(s.samples[s.samples.length - 1][0] - s.lengthM) < 1, `${s.id} samples span its length`);
  }
});

test("options from a trailhead only include segments that touch it", () => {
  const opts = optionsFrom(network, "elephant-hill-th");
  assert.deepEqual(
    opts.map((o) => o.segment.id),
    ["chesler-th-north"],
  );
});

test("disconnected segments cannot be added", () => {
  const route: Route = { start: "elephant-hill-th", steps: [] };
  assert.throws(() => extendRoute(network, route, "south-connector"));
});

test("walking a segment backward reverses its elevation samples", () => {
  const seg = network.segments.find((s) => s.id === "north-connector")!;
  const back = stepSamples(seg, true);
  assert.equal(back[0][1], seg.samples[seg.samples.length - 1][1]);
  assert.equal(back[0][0], 0);
  assert.ok(Math.abs(back[back.length - 1][0] - seg.lengthM) < 1e-6);
});

test("an out-and-back has equal gain and loss and doubles the distance", () => {
  const out = build("elephant-hill-th", ["chesler-th-north"]);
  const back = extendRoute(network, out, "chesler-th-north");
  assert.equal(routeEnd(network, back), "elephant-hill-th");
  assert.equal(routeShape(network, back), "out-and-back");
  const stats = routeStats(network, back);
  const one = network.segments.find((s) => s.id === "chesler-th-north")!.lengthM;
  assert.ok(Math.abs(stats.distanceM - 2 * one) < 1e-6);
  assert.ok(Math.abs(stats.gainM - stats.lossM) < 5);
});

test("the Chesler Park loop is recognized as a loop through real junctions", () => {
  const loop = build("elephant-hill-th", [
    "chesler-th-north",
    "chesler-north-ec",
    "chesler-park-west",
    "elephant-sc-chesler",
    "elephant-north-sc",
    "chesler-north-ec",
    "chesler-th-north",
  ]);
  assert.equal(routeEnd(network, loop), "elephant-hill-th");
  // The stem from the trailhead is walked twice, the loop around Chesler Park once.
  assert.equal(routeShape(network, loop), "lollipop");
  const profile = routeProfile(network, loop);
  for (let i = 1; i < profile.length; i++) assert.ok(profile[i][0] >= profile[i - 1][0]);
});

test("undo removes only the last step", () => {
  const r = build("elephant-hill-th", ["chesler-th-north", "chesler-north-ec"]);
  assert.deepEqual(
    undoStep(r).steps.map((s) => s.segmentId),
    ["chesler-th-north"],
  );
});

test("campsites along a route are ordered by distance", () => {
  const r = build("elephant-hill-th", ["chesler-th-north", "chesler-north-ec", "chesler-park-west"]);
  const sites = campsitesAlongRoute(network, r, 450);
  assert.ok(sites.length > 0);
  for (let i = 1; i < sites.length; i++) assert.ok(sites[i].alongRouteM >= sites[i - 1].alongRouteM);
});

test("a loop with no repeated trail is a loop", () => {
  const loop = build("salt-flat-th", ["bigspring-upper", "south-connector", "elephant-north-sc", "chesler-north-ec", "north-connector", "bigspring-upper"]);
  assert.equal(routeShape(network, loop), "lollipop");
  const pure = build("jct-north-connector", ["chesler-north-ec", "elephant-north-sc", "south-connector", "north-connector"]);
  assert.equal(routeEnd(network, pure), "jct-north-connector");
});
