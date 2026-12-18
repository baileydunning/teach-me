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

export type WaterPlanChoice = "refill-spring" | "carry-all" | "wash";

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
      "Blue dashed lines are intermittent streams. They carry water only some of the time, and are usually dry. They are a reason to watch for flash floods, not a water supply.",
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
            Find water on the map
          </h2>
          <Lead>
            Look for blue: springs are named in blue, and blue lines show where
            water flows, at least sometimes.
          </Lead>
          <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
            <li>The map marks Soda Spring near the Elephant Hill trailhead.</li>
            <li>
              Blue dashed washes cross many of the trails in your network.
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
        Spring location from the USGS Geographic Names Information System. Your
        route from Lesson 3 is shown if you built one.
      </p>
    </LessonLayout>
  );
}
