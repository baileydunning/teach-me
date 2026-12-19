"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { network } from "@/content/network";
import {
  campsitesAlongRoute,
  climbAndDescent,
  routeProfile,
  routeShape,
  routeStats,
  type Route,
} from "@/lib/routes";
import { ChoiceButton, Feedback, LessonLayout, Lead, TryThis } from "../ui";
import ElevationProfile from "../route/ElevationProfile";
import { formatDistance, formatElevation } from "@/lib/units";
import { useSettings } from "../settings/settings";

const RouteMap = dynamic(() => import("../route/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="aspect-[4/5] w-full rounded-sm border border-line bg-paper-deep sm:aspect-[4/3]" />
  ),
});

export const CAMPSITE_SEARCH_M = 450;

export type DaySplit = {
  day1M: number;
  day2M: number;
  day1GainM: number;
  day2GainM: number;
};

/** Split a route's profile at the campsite into two hiking days. */
export function splitDays(route: Route, alongRouteM: number): DaySplit {
  const profile = routeProfile(network, route);
  const total = profile.length ? profile[profile.length - 1][0] : 0;
  return {
    day1M: alongRouteM,
    day2M: total - alongRouteM,
    day1GainM: climbAndDescent(profile.filter(([d]) => d <= alongRouteM)).gainM,
    day2GainM: climbAndDescent(profile.filter(([d]) => d >= alongRouteM)).gainM,
  };
}

type Props = {
  route: Route | null;
  campsiteId: string | null;
  onCampsiteChange: (id: string) => void;
  onEditRoute: () => void;
};

export default function CampsiteLesson({
  route,
  campsiteId,
  onCampsiteChange,
  onEditRoute,
}: Props) {
  const { units } = useSettings();
  const shape = route ? routeShape(network, route) : "partial";
  const sites = useMemo(
    () => (route ? campsitesAlongRoute(network, route, CAMPSITE_SEARCH_M) : []),
    [route],
  );
  const chosen = sites.find((s) => s.campsite.id === campsiteId) ?? null;
  const split = chosen && route ? splitDays(route, chosen.alongRouteM) : null;
  const profile = useMemo(
    () => (route ? routeProfile(network, route) : []),
    [route],
  );
  const stats = route && route.steps.length ? routeStats(network, route) : null;

  if (!route || shape === "partial") {
    return (
      <div className="max-w-prose space-y-4">
        <Lead>
          First, finish a route that starts and ends at a trailhead. Then you
          can choose where to camp along it.
        </Lead>
        <button
          type="button"
          onClick={onEditRoute}
          className="min-h-12 rounded-full bg-forest px-6 font-semibold text-paper hover:bg-forest-soft"
        >
          Back to building your route
        </button>
      </div>
    );
  }

  const share = split ? split.day1M / (split.day1M + split.day2M) : 0;

  return (
    <LessonLayout
      aside={
        <>
          <Lead>
            Backpackers in the Needles camp at designated sites. Pick one along
            your route.
          </Lead>
          <p className="leading-relaxed text-ink-soft">
            Each site is reserved on your overnight permit, and NPS asks that
            you keep all camping activities within the site&apos;s boundaries.
          </p>
          {sites.length === 0 ? (
            <Feedback tone="info" title="No designated sites near this route">
              <p>
                Your route does not pass near a designated backpacking site.
                Routes into the backcountry canyons, such as Chesler Park, Big
                Spring, Lost Canyon or Salt Creek, pass several. The short loops
                from the paved road do not.
              </p>
              <button
                type="button"
                onClick={onEditRoute}
                className="mt-2 min-h-11 font-semibold text-forest underline underline-offset-4"
              >
                Change your route
              </button>
            </Feedback>
          ) : (
            <>
              <TryThis>
                Choose a campsite and see how it splits your trip into two days.
              </TryThis>
              <div
                role="group"
                aria-label="Campsites along your route"
                className="grid gap-2"
              >
                {sites.map((s) => (
                  <ChoiceButton
                    key={s.campsite.id}
                    selected={s.campsite.id === campsiteId}
                    onClick={() => onCampsiteChange(s.campsite.id)}
                  >
                    <span className="font-serif text-lg font-semibold">
                      {s.campsite.name}
                    </span>
                    <span className="text-sm opacity-80">
                      {
                        network.campsites.find((c) => c.id === s.campsite.id)
                          ?.area
                      }{" "}
                      · {formatDistance(s.alongRouteM, units)} in
                    </span>
                  </ChoiceButton>
                ))}
              </div>
            </>
          )}

          <Feedback
            tone={split ? "info" : null}
            title={chosen ? `Camping at ${chosen.campsite.name}` : undefined}
          >
            {split && chosen && (
              <>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="font-semibold">Day 1</dt>
                  <dd>
                    {formatDistance(split.day1M, units)}, climbing{" "}
                    {formatElevation(split.day1GainM, units)}
                  </dd>
                  <dt className="font-semibold">Day 2</dt>
                  <dd>
                    {formatDistance(split.day2M, units)}, climbing{" "}
                    {formatElevation(split.day2GainM, units)}
                  </dd>
                </dl>
                {share > 0.65 && (
                  <p>
                    Most of your distance falls on day one, when your pack is
                    heaviest with water. A site further along evens that out.
                  </p>
                )}
                {share < 0.35 && (
                  <p>
                    Day one is short and day two is long. That can work for an
                    afternoon start, but you will carry your remaining water a
                    long way on day two.
                  </p>
                )}
                {share >= 0.35 && share <= 0.65 && (
                  <p>A fairly even split between the two days.</p>
                )}
                <p className="text-sm text-ink-soft">
                  The site sits about {Math.round(chosen.offTrailM / 10) * 10} m
                  from the trail line, reached by a short spur not included in
                  these totals.
                </p>
              </>
            )}
          </Feedback>
        </>
      }
    >
      <RouteMap
        route={route}
        optionIds={[]}
        campsites={sites.map((s) => s.campsite)}
        selectedCampsiteId={campsiteId}
        onCampsite={(id) =>
          sites.some((s) => s.campsite.id === id) && onCampsiteChange(id)
        }
      />
      {stats && (
        <div className="mt-6">
          <ElevationProfile
            profile={profile}
            marker={
              chosen
                ? { distanceM: chosen.alongRouteM, label: chosen.campsite.name }
                : undefined
            }
            summary={`Elevation profile of your route${chosen ? ` with campsite ${chosen.campsite.name} marked ${formatDistance(chosen.alongRouteM, units)} in` : ""}.`}
          />
        </div>
      )}
      <p className="mt-3 text-sm text-ink-soft">
        Campsite locations: OpenStreetMap, which labels these as designated
        backcountry sites. Check them against the official NPS Needles map when
        you plan a real trip.
      </p>
    </LessonLayout>
  );
}
