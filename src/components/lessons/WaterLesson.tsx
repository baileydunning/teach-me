"use client";

import { useId } from "react";
import {
  NEEDLES_MAX_GROUP,
  NPS_MIN_LITERS_PER_DAY,
  formatLiters,
  planWater,
} from "@/lib/water";
import type { Route } from "@/lib/routes";
import { Feedback, LessonLayout, Lead, TryThis } from "../ui";
import WaterSources, { type WaterPlanChoice } from "./WaterSources";
import { formatWeight } from "@/lib/units";
import { useSettings } from "../settings/settings";

export type WaterSettings = {
  nights: number;
  people: number;
  litersPerDay: number;
};

type Props = {
  settings: WaterSettings;
  onChange: (next: WaterSettings) => void;
  route: Route | null;
  planChoice: WaterPlanChoice | null;
  onPlanChoice: (c: WaterPlanChoice) => void;
};

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  valueText,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  valueText: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <span
          className="font-serif text-xl font-semibold text-rock"
          aria-hidden="true"
        >
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="topo-range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export default function WaterLesson({
  settings,
  onChange,
  route,
  planChoice,
  onPlanChoice,
}: Props) {
  const { units } = useSettings();
  const plan = planWater({
    nights: settings.nights,
    people: settings.people,
    litersPerPersonPerDay: settings.litersPerDay,
  });
  const bottles = Math.ceil(plan.litersPerPerson);

  return (
    <div className="space-y-14">
      <WaterSources route={route} choice={planChoice} onChoose={onPlanChoice} />
      <div className="border-t border-line pt-10">
        <LessonLayout
          aside={
            <>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Planning your water
              </h2>
              <Lead>
                Water is heavy, and in the Needles you cannot count on finding
                more along the trail.
              </Lead>
              <p className="leading-relaxed text-ink-soft">
                NPS says water sources here are unreliable, so plan to carry all
                you need: at least {NPS_MIN_LITERS_PER_DAY} liters per person
                per day, and more when it is over 80 °F.
              </p>
              <TryThis>
                Change the trip length and see how much weight it adds to each
                pack.
              </TryThis>

              <div className="space-y-4 rounded-sm border border-line bg-paper p-4">
                <Slider
                  label="Nights out"
                  value={settings.nights}
                  min={1}
                  max={3}
                  step={1}
                  display={`${settings.nights} ${settings.nights === 1 ? "night" : "nights"}`}
                  valueText={`${settings.nights} nights, ${plan.days} days`}
                  onChange={(nights) => onChange({ ...settings, nights })}
                />
                <Slider
                  label="People in your group"
                  value={settings.people}
                  min={1}
                  max={NEEDLES_MAX_GROUP}
                  step={1}
                  display={`${settings.people}`}
                  valueText={`${settings.people} people`}
                  onChange={(people) => onChange({ ...settings, people })}
                />
                <Slider
                  label="Water per person per day"
                  value={settings.litersPerDay}
                  min={3}
                  max={8}
                  step={0.5}
                  display={formatLiters(settings.litersPerDay)}
                  valueText={`${settings.litersPerDay} liters`}
                  onChange={(litersPerDay) =>
                    onChange({ ...settings, litersPerDay })
                  }
                />
                <p className="text-sm text-ink-soft">
                  The Needles allows up to {NEEDLES_MAX_GROUP} people on one
                  backpacking permit. Extra nights here are spent at the same
                  campsite.
                </p>
              </div>

              <Feedback
                tone={plan.belowNpsMinimum ? "incorrect" : "info"}
                title={
                  plan.belowNpsMinimum
                    ? "Below the NPS minimum"
                    : `${formatWeight(plan.poundsPerPerson, units)} of water in each pack`
                }
              >
                {plan.belowNpsMinimum ? (
                  <p>
                    NPS recommends at least {NPS_MIN_LITERS_PER_DAY} liters per
                    person per day. Bring it back up before you go.
                  </p>
                ) : (
                  <p>
                    Each extra night adds {formatLiters(settings.litersPerDay)}{" "}
                    and about{" "}
                    {formatWeight(settings.litersPerDay * 2.20462, units)} per
                    person, before food, shelter and the rest of your gear.
                  </p>
                )}
              </Feedback>
            </>
          }
        >
          <div aria-live="polite" className="space-y-6">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-4">
              {[
                ["Trip length", `${plan.days} days`],
                ["Water per person", formatLiters(plan.litersPerPerson)],
                ["Water for the group", formatLiters(plan.litersForGroup)],
                [
                  "Water weight per person",
                  formatWeight(plan.poundsPerPerson, units),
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

            <figure>
              <div
                className="flex flex-wrap gap-2"
                role="img"
                aria-label={`About ${bottles} one-liter bottles per person`}
              >
                {Array.from({ length: bottles }, (_, i) => (
                  <svg
                    key={i}
                    width="28"
                    height="52"
                    viewBox="0 0 28 52"
                    aria-hidden="true"
                  >
                    <rect
                      x="9"
                      y="1"
                      width="10"
                      height="6"
                      rx="1.5"
                      fill="var(--color-forest)"
                    />
                    <rect
                      x="3"
                      y="8"
                      width="22"
                      height="42"
                      rx="5"
                      fill="var(--color-paper)"
                      stroke="var(--color-forest)"
                      strokeWidth="2"
                    />
                    <rect
                      x="5"
                      y={i < plan.litersPerPerson - 0.01 ? 16 : 33}
                      width="18"
                      height={i < plan.litersPerPerson - 0.01 ? 32 : 15}
                      rx="3"
                      fill="#7fa7c4"
                    />
                  </svg>
                ))}
              </div>
              <figcaption className="mt-2 text-sm text-ink-soft">
                Each bottle is one liter, per person. One liter of water weighs
                {units === "metric" ? " 1 kg." : " about 2.2 lb."}
              </figcaption>
            </figure>

            <p className="text-sm text-ink-soft">
              Educational estimate that assumes you carry all your water from
              the trailhead. Real needs depend on heat, effort and each person.
            </p>
          </div>
        </LessonLayout>
      </div>
    </div>
  );
}
