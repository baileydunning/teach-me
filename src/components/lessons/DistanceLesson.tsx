"use client";

import { useMemo } from "react";
import { network } from "@/content/network";
import {
  M_PER_MILE,
  formatHours,
  formatMiles,
  haversineMeters,
  planningHours,
} from "@/lib/geo";
import { segmentById } from "@/lib/routes";
import {
  Caption,
  ChoiceButton,
  Feedback,
  LessonLayout,
  Lead,
  TryThis,
} from "../ui";

const SEGMENT_ID = "north-connector";
const W = 600;
const PAD = 40;

type Props = { answer: number | null; onAnswer: (miles: number) => void };

/** Reading a scale bar, then comparing straight-line and trail distance on a real trail. */
export default function DistanceLesson({ answer, onAnswer }: Props) {
  const seg = segmentById(network, SEGMENT_ID);
  const { path, start, end, H, pxPerMile, straightM } = useMemo(() => {
    const lats = seg.geometry.map((p) => p[0]);
    const lons = seg.geometry.map((p) => p[1]);
    const [s, n, w, e] = [
      Math.min(...lats),
      Math.max(...lats),
      Math.min(...lons),
      Math.max(...lons),
    ];
    const kx = Math.cos((((s + n) / 2) * Math.PI) / 180);
    const scale = (W - PAD * 2) / ((e - w) * kx);
    const height = Math.round((n - s) * scale + PAD * 2 + 30);
    const px = ([lat, lon]: [number, number]) => ({
      x: PAD + (lon - w) * kx * scale,
      y: PAD + (n - lat) * scale,
    });
    const first = seg.geometry[0];
    const last = seg.geometry[seg.geometry.length - 1];
    // One degree of latitude is ~111,195 m, so this gives pixels per mile on the drawing.
    const metersPerPx = 111195 / scale;
    return {
      path: seg.geometry
        .map(
          (p, i) =>
            `${i ? "L" : "M"}${px(p).x.toFixed(1)} ${px(p).y.toFixed(1)}`,
        )
        .join(""),
      start: px(first),
      end: px(last),
      H: height,
      pxPerMile: M_PER_MILE / metersPerPx,
      straightM: haversineMeters(first, last),
    };
  }, [seg]);

  const straightMi = Math.round((straightM / M_PER_MILE) * 10) / 10;
  const options = [
    0.5,
    straightMi,
    Math.round((seg.lengthM / M_PER_MILE) * 10) / 10,
    3.5,
  ];
  const correct = answer === straightMi;
  const extra = Math.round((seg.lengthM / straightM - 1) * 100);

  return (
    <section
      aria-labelledby="distance-heading"
      className="border-t border-line pt-10"
    >
      <LessonLayout
        aside={
          <>
            <h2
              id="distance-heading"
              className="font-serif text-2xl font-semibold text-forest"
            >
              Read distances
            </h2>
            <Lead>
              The scale bar turns a length on the map into a distance on the
              ground.
            </Lead>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
              <li>
                Lay the scale bar beside the two points, or mark its length on
                the edge of a piece of paper.
              </li>
              <li>
                Trails bend around cliffs and canyons, so the distance you walk
                is longer than the straight line.
              </li>
              <li>
                To measure a trail, follow its curves in short pieces and add
                them up.
              </li>
            </ul>
            <TryThis>
              This is the real North Connector Trail. Using the scale bar, about
              how far apart are its two ends in a straight line?
            </TryThis>
            <div
              role="group"
              aria-label="Straight-line distance"
              className="grid grid-cols-2 gap-2"
            >
              {options.map((mi) => (
                <ChoiceButton
                  key={mi}
                  selected={answer === mi}
                  onClick={() => onAnswer(mi)}
                >
                  <span className="w-full text-center font-semibold">
                    {mi} mi
                  </span>
                </ChoiceButton>
              ))}
            </div>
            <Feedback
              tone={answer === null ? null : correct ? "correct" : "incorrect"}
              title={correct ? "Good measuring" : "Measure again"}
            >
              {answer !== null &&
                (correct ? (
                  <>
                    <p>
                      The ends are about {straightMi} mi apart as the crow
                      flies. But the trail winds, so you would walk{" "}
                      {formatMiles(seg.lengthM)}, about {extra}% farther.
                    </p>
                    <p>
                      At the NPS planning pace of 2 miles per hour, that is
                      about {formatHours(planningHours(seg.lengthM))} of
                      walking, before breaks.
                    </p>
                  </>
                ) : answer ===
                  Math.round((seg.lengthM / M_PER_MILE) * 10) / 10 ? (
                  <p>
                    That is the length along the winding trail. The question
                    asks for the straight line between the two ends. Lay the
                    scale bar on the dashed line.
                  </p>
                ) : (
                  <p>
                    Compare the dashed line with the scale bar. How many scale
                    bars would fit along it?
                  </p>
                ))}
            </Feedback>
          </>
        }
      >
        <figure>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full rounded-sm border border-line bg-paper"
            role="img"
            aria-label={`The North Connector Trail drawn to scale. Its two ends are joined by a dashed straight line. A scale bar shows one mile, divided into quarters. The straight line is about ${straightMi} miles long.`}
          >
            <line
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="var(--color-rock)"
              strokeWidth={2}
              strokeDasharray="6 5"
            />
            <path
              d={path}
              fill="none"
              stroke="var(--color-forest)"
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
            {[start, end].map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={6}
                fill="var(--color-paper)"
                stroke="var(--color-forest)"
                strokeWidth={2.5}
              />
            ))}
            <text
              x={W - 12}
              y={20}
              textAnchor="end"
              fontSize={12}
              fontWeight={700}
              fill="var(--color-ink-soft)"
            >
              N ↑
            </text>

            {/* Scale bar: one mile in quarters */}
            <g
              transform={`translate(${PAD} ${H - 28})`}
              fontSize={11}
              fill="var(--color-ink)"
            >
              {[0, 1, 2, 3].map((q) => (
                <rect
                  key={q}
                  x={(q * pxPerMile) / 4}
                  y={0}
                  width={pxPerMile / 4}
                  height={7}
                  fill={q % 2 ? "var(--color-paper)" : "var(--color-ink)"}
                  stroke="var(--color-ink)"
                  strokeWidth={0.8}
                />
              ))}
              {[0, 0.5, 1].map((mi) => (
                <text key={mi} x={mi * pxPerMile} y={22} textAnchor="middle">
                  {mi === 1 ? "1 mi" : mi}
                </text>
              ))}
            </g>
          </svg>
          <Caption>
            Real trail geometry from OpenStreetMap, drawn to scale. Solid: the
            trail. Dashed: the straight line between its ends.
          </Caption>
        </figure>
      </LessonLayout>
    </section>
  );
}
