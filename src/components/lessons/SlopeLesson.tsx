"use client";

import { useId } from "react";
import { CONTOUR_INTERVAL_FT } from "@/content/terrains";
import {
  ChoiceButton,
  Feedback,
  LessonLayout,
  Lead,
  TryThis,
  formatFeet,
} from "../ui";

export type SlopeChoice = "A" | "B";

const GAIN_FT = 200;
const BASE_FT = 5000;
const MIN_RUN = 200;
const MAX_RUN = 1000;
/** One scale for both axes, so profiles are drawn without vertical exaggeration. */
const PX_PER_FT = 0.3;
const START_X = 24;
const WIDTH = START_X * 2 + MAX_RUN * PX_PER_FT;

const practice: Record<SlopeChoice, number> = { A: 250, B: 900 };
const EASIER: SlopeChoice = "B";

/** Average grade of a straight ramp, as a percentage. Pure and exact for this model. */
export const gradePercent = (run: number) => Math.round((GAIN_FT / run) * 100);

function SlopeDiagram({
  run,
  title,
  showProfile,
  labelledBy,
}: {
  run: number;
  title?: string;
  showProfile: boolean;
  labelledBy?: string;
}) {
  const levels = Array.from(
    { length: GAIN_FT / CONTOUR_INTERVAL_FT + 1 },
    (_, i) => i,
  );
  const xAt = (i: number) =>
    START_X + ((i * run) / (levels.length - 1)) * PX_PER_FT;
  const topX = xAt(levels.length - 1);
  const planH = 78;
  const profileH = GAIN_FT * PX_PER_FT + 34;
  const ground = profileH - 14;
  const height = showProfile ? planH + profileH + 12 : planH + 22;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      className="w-full rounded-sm border border-line bg-paper"
      role="img"
      aria-labelledby={labelledBy}
      aria-label={
        labelledBy
          ? undefined
          : `${title ?? "Slope"}: ${levels.length} contour lines spread over ${run} feet of horizontal distance, rising ${GAIN_FT} feet.${
              showProfile
                ? ` The side profile shows an average grade of ${gradePercent(run)} percent.`
                : ""
            }`
      }
    >
      {/* Plan view: contour lines across a strip of hillside. */}
      <rect
        x={START_X}
        y={10}
        width={MAX_RUN * PX_PER_FT}
        height={planH - 20}
        fill="var(--color-paper-deep)"
      />
      {levels.map((i) => (
        <g key={i}>
          <line
            x1={xAt(i)}
            x2={xAt(i)}
            y1={10}
            y2={planH - 10}
            stroke="var(--color-contour)"
            strokeWidth={i === 0 || i === levels.length - 1 ? 2 : 1.2}
          />
        </g>
      ))}
      <text
        x={xAt(0)}
        y={planH + 4}
        fontSize={11}
        textAnchor="middle"
        fill="var(--color-ink-soft)"
      >
        {BASE_FT.toLocaleString("en-US")}
      </text>
      <text
        x={topX}
        y={planH + 4}
        fontSize={11}
        textAnchor="middle"
        fill="var(--color-ink-soft)"
      >
        {(BASE_FT + GAIN_FT).toLocaleString("en-US")}
      </text>

      {showProfile && (
        <g transform={`translate(0 ${planH + 12})`}>
          <path
            d={`M0 ${ground}L${xAt(0)} ${ground}L${topX} ${ground - GAIN_FT * PX_PER_FT}L${WIDTH} ${ground - GAIN_FT * PX_PER_FT}L${WIDTH} ${profileH}L0 ${profileH}Z`}
            fill="var(--color-sage-pale)"
            stroke="var(--color-forest)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {levels.map((i) => (
            <line
              key={i}
              x1={xAt(i)}
              x2={xAt(i)}
              y1={0}
              y2={ground - i * CONTOUR_INTERVAL_FT * PX_PER_FT}
              stroke="var(--color-contour)"
              strokeDasharray="2 3"
              strokeOpacity={0.6}
            />
          ))}
          <text
            x={WIDTH - 8}
            y={14}
            fontSize={12}
            textAnchor="end"
            fontWeight={700}
            fill="var(--color-rock)"
          >
            {gradePercent(run)}% average grade
          </text>
        </g>
      )}
    </svg>
  );
}

type Props = {
  run: number;
  onRunChange: (value: number) => void;
  choice: SlopeChoice | null;
  onChoose: (choice: SlopeChoice) => void;
};

export default function SlopeLesson({
  run,
  onRunChange,
  choice,
  onChoose,
}: Props) {
  const sliderId = useId();
  const questionId = useId();
  const answeredCorrectly = choice === EASIER;

  return (
    <div className="space-y-14">
      <section aria-labelledby={`${sliderId}-heading`}>
        <LessonLayout
          aside={
            <>
              <h2 id={`${sliderId}-heading`} className="sr-only">
                Explore contour spacing
              </h2>
              <Lead>
                The closer together the contour lines, the steeper the ground.
              </Lead>
              <p className="leading-relaxed text-ink-soft">
                This hillside always climbs {GAIN_FT} ft, crossing six contour
                lines 40 ft apart. Only the horizontal distance changes.
              </p>
            </>
          }
          control={
            <>
              <TryThis>
                Stretch and squeeze the slope. Watch the spacing and the side
                profile together.
              </TryThis>

              <div className="rounded-sm border border-line bg-paper p-4">
                <label htmlFor={sliderId} className="block font-semibold">
                  Horizontal distance
                </label>
                <p
                  className="mt-1 font-serif text-3xl font-semibold text-rock"
                  aria-hidden="true"
                >
                  {formatFeet(run)}
                </p>
                <input
                  id={sliderId}
                  type="range"
                  className="topo-range mt-1"
                  min={MIN_RUN}
                  max={MAX_RUN}
                  step={50}
                  value={run}
                  aria-valuetext={`${formatFeet(run)}, an average grade of ${gradePercent(run)} percent`}
                  onChange={(e) => onRunChange(Number(e.target.value))}
                />
                <div
                  className="flex justify-between text-sm text-ink-soft"
                  aria-hidden="true"
                >
                  <span>Short and steep</span>
                  <span>Long and gentle</span>
                </div>
              </div>
              <p aria-live="polite" className="leading-relaxed">
                {gradePercent(run) >= 50
                  ? "Lines packed tightly: you gain elevation fast, like scrambling up a slickrock wall."
                  : gradePercent(run) >= 30
                    ? "Lines moderately close: a stiff climb."
                    : "Lines spread out: a gradual climb."}
              </p>
            </>
          }
        >
          <figure>
            <SlopeDiagram run={run} title="Adjustable slope" showProfile />
            <p className="mt-2 text-sm text-ink-soft">
              Top: map view, low ground on the left. Bottom: side profile drawn
              at the same scale as the map. Fictional terrain, 40 ft contour
              interval.
            </p>
          </figure>
        </LessonLayout>
      </section>

      <section
        aria-labelledby={questionId}
        className="border-t border-line pt-10"
      >
        <LessonLayout
          aside={
            <>
              <h2
                id={questionId}
                className="font-serif text-2xl font-semibold text-forest"
              >
                You&apos;re carrying a heavy backpack. Which slope would
                generally be easier to climb?
              </h2>
              <p className="leading-relaxed text-ink-soft">
                Both climb {GAIN_FT} ft and are drawn at the same scale. Only
                the map view is shown, just like on the trail.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {(["A", "B"] as const).map((key) => (
                  <ChoiceButton
                    key={key}
                    selected={choice === key}
                    onClick={() => onChoose(key)}
                  >
                    <span className="font-serif text-xl font-semibold">
                      Slope {key}
                    </span>
                  </ChoiceButton>
                ))}
              </div>
              <Feedback
                tone={
                  choice === null
                    ? null
                    : answeredCorrectly
                      ? "correct"
                      : "incorrect"
                }
                title={answeredCorrectly ? "Correct" : "Look again"}
              >
                {answeredCorrectly ? (
                  <>
                    <p>
                      Exactly. These contour lines are farther apart, so you
                      gain elevation over a longer horizontal distance. The side
                      profiles now show both slopes.
                    </p>
                    <p className="text-ink-soft">
                      Steepness is only one part of how hard a climb feels. In
                      the Needles, deep sand, slick rock, heat and a full load
                      of water all matter too.
                    </p>
                  </>
                ) : (
                  <p>
                    Look at how close the contour lines are on Slope A.
                    Elevation changes quickly over a short distance there. Try
                    comparing the two slopes again.
                  </p>
                )}
              </Feedback>
            </>
          }
        >
          <div className="space-y-6">
            {(["A", "B"] as const).map((key) => (
              <figure key={key}>
                <figcaption className="mb-1 font-serif text-lg font-semibold">
                  Slope {key}
                </figcaption>
                <SlopeDiagram
                  run={practice[key]}
                  title={`Slope ${key}`}
                  showProfile={answeredCorrectly}
                />
              </figure>
            ))}
          </div>
        </LessonLayout>
      </section>
    </div>
  );
}
