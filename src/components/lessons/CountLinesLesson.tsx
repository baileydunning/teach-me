"use client";

import { useMemo } from "react";
import {
  CONTOUR_INTERVAL_FT,
  dome,
  domeProfileLine,
  domeSize,
} from "@/content/terrains";
import { buildContours, profileCrossings, sampleLine } from "@/lib/terrain";
import {
  Caption,
  ChoiceButton,
  Feedback,
  LessonLayout,
  Lead,
  TryThis,
  formatFeet,
} from "../ui";

const LOW = 5040;
const HIGH = 5200;
export const COUNT_ANSWER = HIGH - LOW;
const OPTIONS = [120, 160, 200, 240];

type Props = { answer: number | null; onAnswer: (ft: number) => void };

/** Practice using the contour interval to work out an elevation difference. */
export default function CountLinesLesson({ answer, onAnswer }: Props) {
  const contours = useMemo(
    () => buildContours(dome, domeSize, CONTOUR_INTERVAL_FT, 3),
    [],
  );
  const profile = useMemo(
    () => sampleLine(dome, domeProfileLine[0], domeProfileLine[1], 400),
    [],
  );
  const y = domeProfileLine[0].y;
  // Both points sit on the west side of the dome, exactly on a contour line.
  const p = { x: profileCrossings(profile, LOW)[0], y };
  const q = { x: profileCrossings(profile, HIGH)[0], y };
  const index = contours.find((c) => c.level === HIGH)!;
  const correct = answer === COUNT_ANSWER;

  return (
    <LessonLayout
      aside={
        <>
          <h2 className="font-serif text-2xl font-semibold text-forest">
            Count the lines
          </h2>
          <Lead>
            Every map tells you its contour interval: the elevation between one
            line and the next.
          </Lead>
          <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
            <li>On this map the interval is 40 ft.</li>
            <li>
              Every fifth line is an <strong>index contour</strong>. It is drawn
              heavier and labeled with its elevation, so you always have a
              starting point.
            </li>
            <li>
              To find how much you climb, count the gaps between lines and
              multiply by the interval.
            </li>
          </ul>
          <TryThis>
            Point P sits on the 5,040 ft line. How much higher is point Q, on
            the index contour?
          </TryThis>
          <div
            role="group"
            aria-label="Elevation difference between P and Q"
            className="grid grid-cols-2 gap-2"
          >
            {OPTIONS.map((ft) => (
              <ChoiceButton
                key={ft}
                selected={answer === ft}
                onClick={() => onAnswer(ft)}
              >
                <span className="w-full text-center font-semibold">
                  {formatFeet(ft)}
                </span>
              </ChoiceButton>
            ))}
          </div>
          <Feedback
            tone={answer === null ? null : correct ? "correct" : "incorrect"}
            title={correct ? "Right" : "Count again"}
          >
            {answer !== null &&
              (correct ? (
                <p>
                  There are four gaps between P and Q. Four times 40 ft is 160
                  ft of climbing.
                </p>
              ) : (
                <p>
                  Count the gaps between lines, not the lines themselves. Start
                  at P and step inward one line at a time, adding 40 ft for each
                  step, until you reach the labeled line at Q.
                </p>
              ))}
          </Feedback>
        </>
      }
    >
      <figure>
        <svg
          viewBox={`0 0 ${domeSize.width} ${domeSize.height}`}
          className="w-full rounded-sm border border-line bg-paper"
          role="img"
          aria-label="The sandstone dome map again. Point P is on the outermost contour, at 5,040 feet, on the west side. Point Q is on the heavier index contour labeled 5,200 feet. Three lines lie between them."
        >
          {contours.map((c) => (
            <path
              key={c.level}
              d={c.path}
              fill="none"
              stroke="var(--color-contour)"
              strokeWidth={c.index ? 2.4 : 0.9}
              strokeOpacity={c.index ? 1 : 0.75}
            />
          ))}
          <path
            d={index.path}
            fill="none"
            stroke="var(--color-contour)"
            strokeWidth={2.4}
          />
          <line
            x1={p.x}
            x2={q.x}
            y1={y}
            y2={y}
            stroke="var(--color-rock)"
            strokeWidth={1.5}
            strokeDasharray="3 4"
          />
          {[
            { pt: p, label: "P" },
            { pt: q, label: "Q" },
          ].map(({ pt, label }) => (
            <g key={label}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={7}
                fill="var(--color-rock)"
                stroke="var(--color-paper)"
                strokeWidth={2}
              />
              <text
                x={pt.x}
                y={pt.y - 12}
                textAnchor="middle"
                fontSize={14}
                fontWeight={700}
                fill="var(--color-rock)"
              >
                {label}
              </text>
            </g>
          ))}
          <text
            x={q.x + 4}
            y={y + 30}
            fontSize={12}
            fontWeight={700}
            fill="var(--color-contour)"
          >
            5,200
          </text>
          <text x={8} y={18} fontSize={12} fill="var(--color-ink-soft)">
            Contour interval 40 ft
          </text>
        </svg>
        <Caption>
          Fictional terrain. The heavier line is the index contour.
        </Caption>
      </figure>
    </LessonLayout>
  );
}
