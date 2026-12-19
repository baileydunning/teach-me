import Image from "next/image";
import type { RefObject } from "react";
import { lessons, stepOf } from "@/content/lessons";
import { network } from "@/content/network";
import { lessonPhotos } from "@/content/photos";
import { formatHours, planningHours } from "@/lib/geo";
import {
  campsitesAlongRoute,
  nodeById,
  routeEnd,
  routeShape,
  routeStats,
  segmentById,
  type Route,
} from "@/lib/routes";
import { formatLiters, planWater } from "@/lib/water";
import { CAMPSITE_SEARCH_M, splitDays } from "./lessons/CampsiteLesson";
import type { WaterSettings } from "./lessons/WaterLesson";
import { Brand } from "./ui";
import SettingsButton from "./settings/SettingsButton";
import {
  formatDistance,
  formatElevation,
  formatWeight,
  paceLabel,
} from "@/lib/units";
import { useSettings } from "./settings/settings";

type Props = {
  headingRef: RefObject<HTMLHeadingElement | null>;
  route: Route | null;
  campsiteId: string | null;
  water: WaterSettings;
  onRevisit: (step: number) => void;
  onRestart: () => void;
};

const takeaways = [
  "Contour lines connect points of equal elevation.",
  "With the same scale and interval, closely spaced contours mean steeper ground.",
  "Contour patterns reveal landforms: loops for summits, Vs for canyons, an hourglass for saddles.",
  "The shortest route is not always the easiest, and every day out adds water weight.",
];

const shortName = (name: string) => name.replace(" (formerly Squaw Flat)", "");

/** Collapse consecutive steps on trails with the same name into one line of the itinerary. */
function itinerary(route: Route): string[] {
  const names: string[] = [];
  for (const step of route.steps) {
    const name = segmentById(network, step.segmentId).name;
    if (names[names.length - 1] !== name) names.push(name);
  }
  return names;
}

export default function Completion({
  headingRef,
  route,
  campsiteId,
  water,
  onRevisit,
  onRestart,
}: Props) {
  const { units } = useSettings();
  const complete = route && routeShape(network, route) !== "partial";
  const stats = complete ? routeStats(network, route) : null;
  const site = complete
    ? campsitesAlongRoute(network, route, CAMPSITE_SEARCH_M).find(
        (s) => s.campsite.id === campsiteId,
      )
    : undefined;
  const split = site && route ? splitDays(route, site.alongRouteM) : null;
  const plan = planWater({
    nights: water.nights,
    people: water.people,
    litersPerPersonPerDay: water.litersPerDay,
  });

  const rows: [string, string][] = [];
  if (complete && stats && route) {
    const startName = shortName(nodeById(network, route.start).name);
    const endName = shortName(nodeById(network, routeEnd(network, route)).name);
    rows.push([
      "Start and finish",
      startName === endName ? startName : `${startName} to ${endName}`,
    ]);
    rows.push(["Trails", itinerary(route).join(", then ")]);
    rows.push([
      "Distance",
      `${formatDistance(stats.distanceM, units)}, about ${formatHours(planningHours(stats.distanceM))} of walking at ${paceLabel(units)}`,
    ]);
    rows.push([
      "Climb and descent",
      `${formatElevation(stats.gainM, units)} up, ${formatElevation(stats.lossM, units)} down`,
    ]);
  }
  if (site && split) {
    rows.push([
      "Campsite",
      `${site.campsite.name}, ${network.campsites.find((c) => c.id === site.campsite.id)?.area}`,
    ]);
    rows.push(["Day 1", `${formatDistance(split.day1M, units)} to camp`]);
    if (water.nights > 1)
      rows.push([
        "Layover",
        `${water.nights - 1} extra ${water.nights === 2 ? "night" : "nights"} at camp`,
      ]);
    rows.push([
      water.nights > 1 ? "Last day" : "Day 2",
      `${formatDistance(split.day2M, units)} back out`,
    ]);
  }
  rows.push([
    "Trip length",
    `${plan.days} days, ${water.nights} ${water.nights === 1 ? "night" : "nights"}`,
  ]);
  rows.push([
    "Group",
    `${water.people} ${water.people === 1 ? "person" : "people"}`,
  ]);
  rows.push([
    "Water per person",
    `${formatLiters(plan.litersPerPerson)}, about ${formatWeight(plan.poundsPerPerson, units)}`,
  ]);
  rows.push(["Water for the group", formatLiters(plan.litersForGroup)]);

  return (
    <div className="flex min-h-screen flex-col">
      <section
        className="relative isolate overflow-hidden bg-forest print:hidden"
        aria-labelledby="plan-title"
      >
        <Image
          src={lessonPhotos.campsite.src}
          alt={lessonPhotos.campsite.alt}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-pan -z-20 object-cover"
          style={{ objectPosition: lessonPhotos.campsite.focus }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#132119]/95 via-[#132119]/50 to-[#132119]/15"
        />
        <div className="mx-auto flex min-h-[22rem] max-w-6xl flex-col px-4 py-5 sm:min-h-[26rem] sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Brand inverted />
            <SettingsButton inverted />
          </div>
          <div className="mt-auto max-w-3xl pt-16 pb-4">
            <p className="text-sm font-semibold tracking-wide text-[#f4c9b4] uppercase">
              Your trip plan
            </p>
            <h1
              id="plan-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 font-serif text-4xl leading-tight font-semibold text-snow outline-none sm:text-6xl"
            >
              Your Needles adventure
            </h1>
            <p className="mt-3 max-w-2xl font-serif text-xl leading-relaxed text-snow/90 italic">
              The next time you look at a topographic map, you won&apos;t just
              see lines. You&apos;ll see the landscape.
            </p>
          </div>
        </div>
      </section>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-14 sm:px-6 sm:pt-10">
        <h1 className="hidden font-serif text-3xl font-semibold text-forest print:block">
          Your Needles adventure
        </h1>
        <section
          aria-labelledby="plan-heading"
          className="rounded-sm border-2 border-forest bg-paper p-5 sm:p-6"
        >
          <h2
            id="plan-heading"
            className="font-serif text-2xl font-semibold text-forest"
          >
            Canyonlands National Park, Needles District
          </h2>
          {!complete && (
            <p className="mt-2 rounded-sm bg-rock-pale p-3">
              You haven&apos;t finished a route yet.{" "}
              <button
                type="button"
                onClick={() => onRevisit(stepOf("route"))}
                className="font-semibold text-forest underline underline-offset-4"
              >
                Build one in Lesson {stepOf("route")}
              </button>{" "}
              to complete your plan.
            </p>
          )}
          {complete && !site && (
            <p className="mt-2 rounded-sm bg-rock-pale p-3">
              No campsite chosen yet.{" "}
              <button
                type="button"
                onClick={() => onRevisit(stepOf("campsite"))}
                className="font-semibold text-forest underline underline-offset-4"
              >
                Pick one in Lesson {stepOf("campsite")}
              </button>
              .
            </p>
          )}
          <dl className="mt-4 divide-y divide-line">
            {rows.map(([label, value]) => (
              <div
                key={label}
                className="grid gap-1 py-2.5 sm:grid-cols-[12rem_1fr]"
              >
                <dt className="font-semibold">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-6 font-semibold">Before you go</h3>
          <ul className="mt-2 space-y-1.5">
            {[
              "Get an overnight backcountry permit. NPS requires one for every overnight trip.",
              "Check current trail conditions and the weather forecast with the park.",
              "Carry all the water you need. Springs on maps may be dry.",
              "Bring a paper map, and download offline maps. Do not rely on cell service.",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 rounded-sm border-2 border-forest"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            An illustrative plan for learning. It is not a verified itinerary, a
            reservation or a substitute for current information from Canyonlands
            National Park.
          </p>
        </section>

        <div className="mt-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-11 font-semibold text-forest underline underline-offset-4"
          >
            Print this plan
          </button>
        </div>

        <h2 className="mt-10 font-serif text-2xl font-semibold text-forest">
          What you can read now
        </h2>
        <ol className="mt-4 space-y-3">
          {takeaways.map((t, i) => (
            <li key={t} className="flex gap-4 border-b border-line pb-3">
              <span
                aria-hidden="true"
                className="font-serif text-2xl font-semibold text-rock"
              >
                {i + 1}
              </span>
              <span className="pt-1 text-lg leading-relaxed">{t}</span>
            </li>
          ))}
        </ol>

        <div className="print:hidden">
          <h2 className="mt-10 font-serif text-2xl font-semibold text-forest">
            Revisit a lesson
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {lessons.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => onRevisit(l.number)}
                  className="flex min-h-12 w-full items-center gap-3 rounded-sm border-2 border-line px-4 text-left hover:border-forest-soft"
                >
                  <span
                    aria-hidden="true"
                    className="font-serif font-semibold text-rock"
                  >
                    {l.number}
                  </span>
                  {l.title}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onRestart}
            className="mt-8 min-h-12 rounded-full bg-forest px-8 font-semibold text-paper hover:bg-forest-soft"
          >
            Start over
          </button>
        </div>
      </main>
    </div>
  );
}
