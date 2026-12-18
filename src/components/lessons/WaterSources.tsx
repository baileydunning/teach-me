"use client";

import dynamic from "next/dynamic";
import { springs } from "@/content/network";
import type { Route } from "@/lib/routes";
import { ChoiceButton, Feedback, LessonLayout, Lead, TryThis } from "../ui";

const RouteMap = dynamic(() => import("../route/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="aspect-[4/5] w-full rounded-sm border border-line bg-paper-deep sm:aspect-[4/3]" />
  ),
});

export type WaterPlanChoice = "refill-spring" | "carry-all" | "wash" | "river";

const choices: { id: WaterPlanChoice; label: string; feedback: string }[] = [
  {
    id: "refill-spring",
    label: "Carry enough to reach Soda Spring, then refill there",
    feedback:
      "Risky. NPS warns that many springs marked on topographic maps may no longer exist, or may dry up in drought. If it is dry, you are out of water.",
  },
  {
    id: "carry-all",
    label:
      "Carry all the water you need, and treat any water you find as a bonus",
    feedback:
      "That's the plan NPS recommends: water sources here are unreliable, so carry everything you need. If you do find water, filter or treat it before drinking.",
  },
  {
    id: "wash",
    label: "Plan to fill up from the blue dashed washes along the trail",
    feedback:
      "Blue dashed lines are intermittent streams. They carry water only some of the time and are often dry. They are a reason to watch for flash floods, not a water supply.",
  },
  {
    id: "river",
    label: "Hike down Lower Red Lake Canyon and refill from the Colorado River",
    feedback:
      "The river always has water, but NPS warns that its sediment makes it hard to purify, and most river runners carry in all their drinking water. It is also a 1,400 ft climb back out, so carry what you need.",
  },
];

type Props = {
  route: Route | null;
  choice: WaterPlanChoice | null;
  onChoose: (c: WaterPlanChoice) => void;
};

export default function WaterSources({ route, choice, onChoose }: Props) {
  const chosen = choices.find((c) => c.id === choice);
  return (
    <LessonLayout
      aside={
        <>
          <h2 className="font-serif text-2xl font-semibold text-forest">
            Finding water
          </h2>
          <Lead>
            On a topographic map, water is always blue. Each kind of blue means
            something different.
          </Lead>
          <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
            <li>
              <span className="font-semibold">A named spring</span>, like Soda
              Spring near the Elephant Hill trailhead. The blue dots on this map
              mark the named springs near your trails.
            </li>
            <li>
              <span className="font-semibold">A blue dashed line</span> is an
              intermittent stream or wash. Many cross the trails in your
              network. NPS says you may find water seasonally in many of the
              canyons east of Chesler Park, but you cannot count on it.
            </li>
            <li>
              <span className="font-semibold">A solid blue line</span> or a
              blue-filled river flows all or most of the year. The Colorado
              River, at the bottom of Lower Red Lake Canyon, is the big one
              here.
            </li>
            <li>
              Reliable drinking water is at the trailhead end of your trip: NPS
              lists the Needles Visitor Center year-round and the Needles
              Campground from spring through fall. Fill up before you start.
            </li>
          </ul>
          <TryThis>How should you plan your water for this trip?</TryThis>
          <div role="group" aria-label="Water plan" className="grid gap-2">
            {choices.map((c) => (
              <ChoiceButton
                key={c.id}
                selected={choice === c.id}
                onClick={() => onChoose(c.id)}
              >
                <span>{c.label}</span>
              </ChoiceButton>
            ))}
          </div>
          <Feedback
            tone={
              chosen
                ? chosen.id === "carry-all"
                  ? "correct"
                  : "incorrect"
                : null
            }
            title={
              chosen
                ? chosen.id === "carry-all"
                  ? "Correct"
                  : "Think again"
                : undefined
            }
          >
            {chosen && <p>{chosen.feedback}</p>}
          </Feedback>
        </>
      }
    >
      <RouteMap route={route} optionIds={[]} springs={springs} />
      <p className="mt-3 text-sm text-ink-soft">
        Soda Spring from the USGS Geographic Names Information System, other
        springs from OpenStreetMap. Next, you will plan a route with this in
        mind.
      </p>
    </LessonLayout>
  );
}
