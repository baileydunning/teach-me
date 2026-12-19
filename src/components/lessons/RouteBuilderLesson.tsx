"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { network, nodeNotes, springs, trailheads } from "@/content/network";
import { FT_PER_M, formatHours, planningHours } from "@/lib/geo";
import {
  extendRoute,
  nodeById,
  optionsFrom,
  routeEnd,
  routeProfile,
  routeShape,
  routeStats,
  segmentById,
  steepestGrade,
  stepSamples,
  undoStep,
  type Route,
  type RouteOption,
  type RouteShape,
} from "@/lib/routes";
import {
  directionalChange,
  pointsNear,
  terrainCharacter,
  terrainCharacterLabel,
  type TerrainCharacter,
} from "@/lib/terrainRead";
import { ChoiceButton, Feedback, LessonLayout, Lead, TryThis } from "../ui";
import ElevationProfile from "../route/ElevationProfile";
import EstimateCheck from "../route/EstimateCheck";
import {
  formatDistance,
  formatElevation,
  paceLabel,
  type Units,
} from "@/lib/units";
import { useSettings } from "../settings/settings";

const RouteMap = dynamic(() => import("../route/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="aspect-[4/5] w-full rounded-sm border border-line bg-paper-deep sm:aspect-[4/3]" />
  ),
});

const shortName = (name: string) => name.replace(" (formerly Squaw Flat)", "");
const CHARACTERS: TerrainCharacter[] = ["climb", "descend", "rolling", "flat"];

/** Contour-reading hint for each kind of terrain, used after a prediction. */
const characterExplain: Record<TerrainCharacter, string> = {
  climb:
    "Following this trail, you cross contour lines toward higher elevation labels much more than you drop back down.",
  descend:
    "Following this trail, the contour lines you cross step down toward lower elevations most of the way.",
  rolling:
    "This trail crosses contour lines both ways: it climbs over ridges and drops into drainages.",
  flat: "This trail crosses only a few contour lines, so the elevation hardly changes.",
};

/** Whole-route feedback tied back to earlier lessons, chosen from computed stats. */
function routeInsights(
  gainFtPerMile: number,
  grade: number,
  shape: RouteShape,
  units: Units,
) {
  const u = units === "metric" ? "meters" : "feet";
  const notes: string[] = [];
  if (grade >= 0.15)
    notes.push(
      `The steepest stretch climbs or drops about ${Math.round(grade * 100)} ${u} for every 100 ${u} you walk. On the map, that's where the contour lines bunch together.`,
    );
  else
    notes.push(
      "No stretch of this route is especially steep. On the map, the contour lines along it stay fairly spread out.",
    );
  if (gainFtPerMile > 250)
    notes.push(
      "You climb a lot for the distance. Expect slow going with a heavy pack.",
    );
  if (shape === "out-and-back")
    notes.push(
      "You come back the way you went in, so every climb on the way in is a descent on the way out.",
    );
  if (shape === "loop")
    notes.push(
      "A loop: you see new terrain the whole way, and finish where you started.",
    );
  if (shape === "lollipop")
    notes.push(
      "A lollipop: out and back on the same trail, with a loop at the far end. The climbs on the stem become descents on the way home.",
    );
  return notes;
}

type Props = {
  route: Route | null;
  onRouteChange: (route: Route | null) => void;
};

export default function RouteBuilderLesson({ route, onRouteChange }: Props) {
  const { units } = useSettings();
  // Transient: which option is being previewed, and the learner's prediction for it.
  const [preview, setPreview] = useState<RouteOption | null>(null);
  const [prediction, setPrediction] = useState<
    TerrainCharacter | "skipped" | "estimated" | null
  >(null);
  // True once real topographic tiles load: then learners estimate numbers instead of picking a category.
  const [realMap, setRealMap] = useState(false);
  // The trailhead the learner is pointing at in the list, pulsed on the map.
  const [hoveredTrailhead, setHoveredTrailhead] = useState<string | null>(null);

  const end = route ? routeEnd(network, route) : null;
  const options = useMemo(() => (end ? optionsFrom(network, end) : []), [end]);
  const stats = useMemo(
    () => (route && route.steps.length ? routeStats(network, route) : null),
    [route],
  );
  const profile = useMemo(
    () => (route ? routeProfile(network, route) : []),
    [route],
  );
  const shape = route ? routeShape(network, route) : "partial";
  const breaks = useMemo(() => {
    if (!route) return [];
    let d = 0;
    return route.steps
      .slice(0, -1)
      .map((s) => (d += segmentById(network, s.segmentId).lengthM));
  }, [route]);

  const openPreview = (o: RouteOption) => {
    setPreview(o);
    setPrediction(null);
  };
  const closePreview = () => {
    setPreview(null);
    setPrediction(null);
  };
  const take = () => {
    if (route && preview)
      onRouteChange(extendRoute(network, route, preview.segment.id));
    closePreview();
  };

  const endNode = end ? nodeById(network, end) : null;
  const complete = shape !== "partial";
  const miles = stats ? stats.distanceM / 1609.344 : 0;

  const previewInfo = useMemo(() => {
    if (!preview) return null;
    const { segment, reversed } = preview;
    const samples = stepSamples(segment, reversed);
    return {
      actual: terrainCharacter(segment, reversed),
      change: directionalChange(segment, reversed),
      grade: steepestGrade(samples),
      samples,
      camps: pointsNear(segment, network.campsites, 450).map((c) => c.name),
      nearSprings: pointsNear(segment, springs, 400).map((s) => s.name),
    };
  }, [preview]);

  const revealed = prediction !== null;
  const showNumbers = revealed || !realMap;

  return (
    <LessonLayout
      below={
        stats ? (
          <div className="fade-in space-y-4" aria-live="polite">
            <h2 className="font-serif text-xl font-semibold text-forest">
              Your trip so far
            </h2>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-4">
              {[
                ["Distance", formatDistance(stats.distanceM, units)],
                ["Total climb", formatElevation(stats.gainM, units)],
                ["Total descent", formatElevation(stats.lossM, units)],
                [
                  `Time at ${paceLabel(units)}`,
                  formatHours(planningHours(stats.distanceM)),
                ],
              ].map(([label, value]) => (
                <div key={label} className="bg-paper p-3">
                  <dt className="text-sm text-ink-soft">{label}</dt>
                  <dd className="font-serif text-2xl font-semibold text-forest">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <ElevationProfile
              profile={profile}
              breaks={breaks}
              summary={`Elevation profile of your ${formatDistance(stats.distanceM, units)} route, between ${formatElevation(stats.minElevationM, units)} and ${formatElevation(
                stats.maxElevationM,
                units,
              )}, climbing ${formatElevation(stats.gainM, units)} in total.`}
            />
            <p className="text-sm text-ink-soft">
              Time uses the NPS planning pace for Canyonlands backpackers: no
              more than 2 miles (3.2 km) per hour, before breaks. Basemap: USGS
              Topo. Trail lines: OpenStreetMap. Elevations: USGS 3DEP. A
              planning exercise for learning, not a verified route.
            </p>
          </div>
        ) : undefined
      }
      aside={
        <>
          <Lead>
            Use everything so far: read each trail&apos;s contours before you
            commit to it.
          </Lead>

          {!route && (
            <>
              <TryThis>
                Choose where your trip starts. You can click a trailhead on the
                map too.
              </TryThis>
              <div
                role="group"
                aria-label="Starting trailhead"
                className="grid gap-2"
              >
                {trailheads.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setHoveredTrailhead(null);
                      onRouteChange({ start: th.id, steps: [] });
                    }}
                    onMouseEnter={() => setHoveredTrailhead(th.id)}
                    onMouseLeave={() => setHoveredTrailhead(null)}
                    onFocus={() => setHoveredTrailhead(th.id)}
                    onBlur={() => setHoveredTrailhead(null)}
                    className="flex min-h-12 items-center gap-3 rounded-sm border-2 border-line bg-paper px-4 text-left font-semibold hover:border-forest-soft"
                  >
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full border-2 border-forest"
                    />
                    {shortName(th.name)}
                  </button>
                ))}
              </div>
            </>
          )}

          {route && endNode && !preview && (
            <div className="rounded-sm border border-line bg-paper p-4">
              <p className="text-sm text-ink-soft">
                {route.steps.length ? "You are now at" : "Starting from"}
              </p>
              <p className="font-serif text-xl font-semibold text-forest">
                {shortName(endNode.name)}
              </p>
              {nodeNotes[endNode.id] && (
                <p className="mt-2 text-sm leading-relaxed">
                  {nodeNotes[endNode.id]}
                </p>
              )}

              <h2 className="mt-4 font-semibold">Where to next?</h2>
              <p className="text-sm text-ink-soft">
                Pick a trail to look at it closely before you take it.
              </p>
              <ul className="mt-2 grid gap-2">
                {options.map((o) => (
                  <li key={`${o.segment.id}-${o.reversed}`}>
                    <button
                      type="button"
                      onClick={() => openPreview(o)}
                      className="w-full rounded-sm border-2 border-dashed border-rock/70 bg-paper px-4 py-2 text-left hover:border-rock hover:bg-rock-pale/40"
                    >
                      <span className="block font-semibold">
                        {o.segment.name}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        to {shortName(nodeById(network, o.toNode).name)}
                        {!realMap && (
                          <> · {formatDistance(o.segment.lengthM, units)}</>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex gap-4">
                <button
                  type="button"
                  onClick={() =>
                    onRouteChange(route.steps.length ? undoStep(route) : null)
                  }
                  className="min-h-11 font-medium text-forest underline underline-offset-4"
                >
                  Undo last step
                </button>
                <button
                  type="button"
                  onClick={() => onRouteChange(null)}
                  className="min-h-11 font-medium text-forest underline underline-offset-4"
                >
                  Start over
                </button>
              </div>
            </div>
          )}

          {preview && previewInfo && (
            <div className="fade-in rounded-sm border-2 border-[#c2410c] bg-paper p-4">
              <p className="text-sm font-semibold tracking-wide text-[#c2410c] uppercase">
                Read before you go
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-forest">
                {preview.segment.name}
              </h2>
              <p className="text-sm text-ink-soft">
                to {shortName(nodeById(network, preview.toNode).name)}
                {showNumbers && (
                  <>
                    {" "}
                    · {formatDistance(preview.segment.lengthM, units)}, about{" "}
                    {formatHours(planningHours(preview.segment.lengthM))} at{" "}
                    {paceLabel(units)}
                  </>
                )}
              </p>

              {realMap && (
                <EstimateCheck
                  key={`${preview.segment.id}-${preview.reversed}`}
                  lengthM={preview.segment.lengthM}
                  gainM={previewInfo.change.gainM}
                  lossM={previewInfo.change.lossM}
                  onChecked={() => setPrediction("estimated")}
                  onSkip={() => setPrediction("skipped")}
                />
              )}

              {!realMap && !revealed && (
                <>
                  <p className="mt-3 leading-relaxed">
                    Find the highlighted trail on the map. Follow it and watch
                    the contour lines it crosses. What is this stretch like?
                  </p>
                  <div
                    role="group"
                    aria-label="Your prediction"
                    className="mt-3 grid grid-cols-2 gap-2"
                  >
                    {CHARACTERS.map((c) => (
                      <ChoiceButton
                        key={c}
                        selected={false}
                        onClick={() => setPrediction(c)}
                      >
                        <span className="text-sm font-semibold">
                          {terrainCharacterLabel[c]}
                        </span>
                      </ChoiceButton>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrediction("skipped")}
                    className="mt-2 min-h-11 text-sm text-forest underline underline-offset-4"
                  >
                    Skip and show me
                  </button>
                </>
              )}

              <div aria-live="polite">
                {revealed && (
                  <div className="mt-3 space-y-3">
                    {prediction !== "skipped" && prediction !== "estimated" && (
                      <Feedback
                        tone={
                          prediction === previewInfo.actual
                            ? "correct"
                            : "incorrect"
                        }
                        title={
                          prediction === previewInfo.actual
                            ? `Correct: ${terrainCharacterLabel[previewInfo.actual].toLowerCase()}`
                            : `Actually: ${terrainCharacterLabel[previewInfo.actual].toLowerCase()}`
                        }
                      >
                        <p>{characterExplain[previewInfo.actual]}</p>
                      </Feedback>
                    )}
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                      {prediction !== "estimated" && (
                        <>
                          <dt className="font-semibold">Climb</dt>
                          <dd>
                            {formatElevation(previewInfo.change.gainM, units)}
                          </dd>
                          <dt className="font-semibold">Descent</dt>
                          <dd>
                            {formatElevation(previewInfo.change.lossM, units)}
                          </dd>
                        </>
                      )}
                      <dt className="font-semibold">Steepest stretch</dt>
                      <dd>
                        about {Math.round(previewInfo.grade * 100)}% grade
                      </dd>
                      {previewInfo.camps.length > 0 && (
                        <>
                          <dt className="font-semibold">Campsites nearby</dt>
                          <dd>{previewInfo.camps.join(", ")}</dd>
                        </>
                      )}
                      {previewInfo.nearSprings.length > 0 && (
                        <>
                          <dt className="font-semibold">Springs nearby</dt>
                          <dd>
                            {previewInfo.nearSprings.join(", ")} (may be dry)
                          </dd>
                        </>
                      )}
                    </dl>
                    <ElevationProfile
                      profile={previewInfo.samples}
                      summary={`Elevation profile of ${preview.segment.name} in this direction: up ${formatElevation(previewInfo.change.gainM, units)}, down ${formatElevation(
                        previewInfo.change.lossM,
                        units,
                      )}.`}
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={take}
                  className="min-h-11 rounded-full bg-forest px-5 font-semibold text-paper hover:bg-forest-soft"
                >
                  Take this trail
                </button>
                <button
                  type="button"
                  onClick={closePreview}
                  className="min-h-11 rounded-full border-2 border-forest px-5 font-semibold text-forest"
                >
                  Look at another
                </button>
              </div>
            </div>
          )}

          {route && stats && !preview && (
            <Feedback
              tone={complete ? "correct" : "info"}
              title={
                complete
                  ? shape === "loop"
                    ? "A complete loop"
                    : shape === "out-and-back"
                      ? "A complete out-and-back trip"
                      : shape === "lollipop"
                        ? "A complete lollipop loop"
                        : "A complete one-way trip"
                  : "Keep going"
              }
            >
              {!complete && (
                <p>
                  A trip has to end at a trailhead. Keep adding trails until you
                  get back to one.
                </p>
              )}
              {shape === "one-way" && (
                <p>
                  This ends at a different trailhead from where you started, so
                  you would need a shuttle.
                </p>
              )}
              {route.steps.length >= 2 &&
                routeInsights(
                  (stats.gainM * FT_PER_M) / Math.max(miles, 0.1),
                  stats.steepestGrade,
                  shape,
                  units,
                ).map((n) => <p key={n}>{n}</p>)}
            </Feedback>
          )}
        </>
      }
    >
      <RouteMap
        route={route}
        optionIds={preview ? [] : options.map((o) => o.segment.id)}
        previewId={preview?.segment.id ?? null}
        springs={springs}
        pulseNodeId={route ? null : hoveredTrailhead}
        onSegment={(id) => {
          const o = options.find((x) => x.segment.id === id);
          if (o && !preview) openPreview(o);
        }}
        onTrailhead={(id) => onRouteChange({ start: id, steps: [] })}
        onTilesLoaded={() => setRealMap(true)}
      />
    </LessonLayout>
  );
}
