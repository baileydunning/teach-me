"use client";

import { useId, useState } from "react";
import {
  distanceUnit,
  elevationUnit,
  toDistanceUnit,
  toElevationUnit,
  type Units,
} from "@/lib/units";
import { useSettings } from "../settings/settings";
import {
  estimateChoices,
  roundedActual,
  type EstimateKind,
} from "@/lib/estimate";
import { ChoiceButton } from "../ui";

type Props = {
  lengthM: number;
  gainM: number;
  lossM: number;
  onChecked: () => void;
  onSkip: () => void;
};

type Field = "distance" | "climb" | "descent";

const tips: Record<Field, string> = {
  distance:
    "Lay the scale bar along the trail one bar-length at a time, following its bends.",
  climb:
    "Zoom in until the labels show, then count the lines crossed toward higher numbers. Each one is 40 ft.",
  descent: "Count the lines crossed toward lower numbers. Each one is 40 ft.",
};

const fields: {
  key: Field;
  label: string;
  kind: EstimateKind;
  hint: string;
}[] = [
  {
    key: "distance",
    label: "About how long is it?",
    kind: "distance",
    hint: "The number at the right end of the scale bar is how long the bar is. Count how many bar-lengths fit along the trail.",
  },
  {
    key: "climb",
    label: "About how much does it climb?",
    kind: "elevation",
    hint: "Count the contour lines crossed going uphill. Each is 40 ft.",
  },
  {
    key: "descent",
    label: "About how much does it descend?",
    kind: "elevation",
    hint: "Count the contour lines crossed going downhill.",
  },
];

const format = (kind: EstimateKind, v: number, units: Units) =>
  kind === "distance"
    ? `${v.toFixed(1)} ${distanceUnit(units)}`
    : `${v.toLocaleString("en-US")} ${elevationUnit(units)}`;

/** The USGS maps are labeled in feet, so metric hints also give the meter equivalent. */
const withMeters = (text: string, units: Units) =>
  units === "metric" ? text.replace(/40 ft/g, "40 ft (about 12 m)") : text;

/** Pick the closest distance, climb and descent for a trail from the real map. */
export default function EstimateCheck({
  lengthM,
  gainM,
  lossM,
  onChecked,
  onSkip,
}: Props) {
  const id = useId();
  const { units } = useSettings();
  const raw: Record<Field, number> = {
    distance: toDistanceUnit(lengthM, units),
    climb: toElevationUnit(gainM, units),
    descent: toElevationUnit(lossM, units),
  };
  const [picks, setPicks] = useState<Partial<Record<Field, number>>>({});
  const [checked, setChecked] = useState(false);
  const ready = fields.every((f) => picks[f.key] !== undefined);

  const answer = (f: (typeof fields)[number]) =>
    roundedActual(raw[f.key], f.kind);

  return (
    <div className="mt-3">
      <p className="leading-relaxed">
        Zoom in on the highlighted trail and pick the closest answer for each.
      </p>
      <div className="mt-3 space-y-4">
        {fields.map((f) => {
          const right = answer(f);
          return (
            <fieldset key={f.key} aria-describedby={`${id}-${f.key}-hint`}>
              <legend className="font-semibold">{f.label}</legend>
              <p id={`${id}-${f.key}-hint`} className="text-sm text-ink-soft">
                {withMeters(f.hint, units)}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {estimateChoices(raw[f.key], f.kind).map((v) => (
                  <ChoiceButton
                    key={v}
                    selected={picks[f.key] === v}
                    onClick={() => {
                      if (!checked) setPicks({ ...picks, [f.key]: v });
                    }}
                  >
                    <span className="w-full text-center">
                      {format(f.kind, v, units)}
                      {checked && v === right && (
                        <span className="sr-only"> (the real value)</span>
                      )}
                    </span>
                  </ChoiceButton>
                ))}
              </div>
              {checked && (
                <p
                  aria-live="polite"
                  className="mt-1.5 text-sm leading-relaxed"
                >
                  {picks[f.key] === right ? (
                    <span className="font-semibold text-forest">
                      Correct: {format(f.kind, right, units)}.
                    </span>
                  ) : (
                    <>
                      <span className="font-semibold text-rock">
                        It is about {format(f.kind, right, units)}.
                      </span>{" "}
                      {withMeters(tips[f.key], units)}
                    </>
                  )}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
      {!checked ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              setChecked(true);
              onChecked();
            }}
            className="min-h-11 rounded-full bg-rock px-5 font-semibold text-white disabled:opacity-50"
          >
            Check my answers
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="min-h-11 text-sm text-forest underline underline-offset-4"
          >
            Skip and show me
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">
          Small ups and downs between contour lines do not show on a map, so the
          real climb is often a little more than the lines suggest.
        </p>
      )}
    </div>
  );
}
