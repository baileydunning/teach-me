"use client";

import { useId, useMemo } from "react";
import {
  CONTOUR_INTERVAL_FT,
  DOME_BASE_FT,
  DOME_RELIEF_FT,
  dome,
  domeProfileLine,
  domeSize,
} from "@/content/terrains";
import {
  buildContours,
  profileCrossings,
  sampleLine,
  scaleLinear,
  segmentsToPath,
  traceContour,
} from "@/lib/terrain";
import { Caption, LessonLayout, Lead, TryThis, formatFeet } from "../ui";

const PROFILE_HEIGHT = 150;
const MIN_LEVEL = DOME_BASE_FT + CONTOUR_INTERVAL_FT;
const MAX_LEVEL = 5240;

type Props = { elevation: number; onElevationChange: (value: number) => void };

export default function ContourLesson({ elevation, onElevationChange }: Props) {
  const sliderId = useId();
  const readoutId = useId();

  const contours = useMemo(
    () => buildContours(dome, domeSize, CONTOUR_INTERVAL_FT, 3),
    [],
  );
  const profile = useMemo(
    () => sampleLine(dome, domeProfileLine[0], domeProfileLine[1], 200),
    [],
  );
  const selectedPath = useMemo(
    () => segmentsToPath(traceContour(dome, domeSize, elevation, 2)),
    [elevation],
  );
  const crossings = useMemo(
    () => profileCrossings(profile, elevation),
    [profile, elevation],
  );

  const yScale = scaleLinear(
    [DOME_BASE_FT - 20, DOME_BASE_FT + DOME_RELIEF_FT + 30],
    [PROFILE_HEIGHT - 18, 12],
  );
  const profilePath = profile
    .map(
      (s, i) =>
        `${i ? "L" : "M"}${s.distance.toFixed(1)} ${yScale(s.elevation).toFixed(1)}`,
    )
    .join("");
  const groundPath = `${profilePath}L${domeSize.width} ${PROFILE_HEIGHT}L0 ${PROFILE_HEIGHT}Z`;
  const lineY = yScale(elevation);
  const sliceY = domeProfileLine[0].y;
  const levelIndex = (elevation - DOME_BASE_FT) / CONTOUR_INTERVAL_FT;

  const position =
    elevation === MAX_LEVEL
      ? "This is the highest contour line: the innermost loop, just below the top of the dome."
      : elevation === MIN_LEVEL
        ? "This is the lowest contour line: the outermost loop, near the base of the dome."
        : `This is contour line ${levelIndex} of 6, counting up from the base.`;

  return (
    <LessonLayout
      aside={
        <>
          <Lead>
            Contour lines connect places at the same elevation. Together, they
            reveal the shape of the land.
          </Lead>
          <p className="leading-relaxed text-ink-soft">
            The Needles are full of sandstone domes and knobs like this one. The
            top view is how a map shows it, from above. The bottom view slices
            the same dome from west to east.
          </p>
        </>
      }
      control={
        <>
          <TryThis>
            Move the slider and watch the same elevation light up in both views.
          </TryThis>

          <div className="rounded-sm border border-line bg-paper p-4">
            <label htmlFor={sliderId} className="block font-semibold">
              Elevation to highlight
            </label>
            <p
              id={readoutId}
              className="mt-1 font-serif text-3xl font-semibold text-rock"
              aria-hidden="true"
            >
              {formatFeet(elevation)}
            </p>
            <input
              id={sliderId}
              type="range"
              className="topo-range mt-1"
              min={MIN_LEVEL}
              max={MAX_LEVEL}
              step={CONTOUR_INTERVAL_FT}
              value={elevation}
              aria-valuetext={`${formatFeet(elevation)}. ${position}`}
              onChange={(e) => onElevationChange(Number(e.target.value))}
            />
            <div
              className="flex justify-between text-sm text-ink-soft"
              aria-hidden="true"
            >
              <span>{formatFeet(MIN_LEVEL)}</span>
              <span>{formatFeet(MAX_LEVEL)}</span>
            </div>
          </div>

          <div aria-live="polite" className="space-y-2 leading-relaxed">
            <p>{position}</p>
            <p className="text-ink-soft">
              Everything inside the highlighted loop is higher than{" "}
              {formatFeet(elevation)}. Everything outside it is lower.
            </p>
          </div>
        </>
      }
      afterControl={
        <>
          <details className="rounded-sm border border-line p-3">
            <summary className="cursor-pointer font-semibold text-forest">
              Notice anything about the spacing?
            </summary>
            <p className="mt-2 leading-relaxed">
              The lines are closer together on the east (right) side. The side
              profile shows why: that side of the dome is steeper. Lesson 2 is
              all about this.
            </p>
          </details>
        </>
      }
    >
      <figure>
        <svg
          viewBox={`0 0 ${domeSize.width} ${domeSize.height + PROFILE_HEIGHT + 24}`}
          className="w-full rounded-sm border border-line bg-paper"
          role="img"
          aria-label={`Map and side profile of a fictional sandstone dome. Six contour lines at a 40-foot interval form nested loops. The ${formatFeet(
            elevation,
          )} contour is highlighted on the map, and the same elevation is marked as a horizontal line on the profile below, where it meets the slope at two points.`}
        >
          {/* Overhead map */}
          <g>
            {contours.map((c) => (
              <path
                key={c.level}
                d={c.path}
                fill="none"
                stroke="var(--color-contour)"
                strokeWidth={c.index ? 1.6 : 0.9}
                strokeOpacity={0.75}
              />
            ))}
            <path
              d={selectedPath}
              fill="none"
              stroke="var(--color-rock)"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <line
              x1={0}
              x2={domeSize.width}
              y1={sliceY}
              y2={sliceY}
              stroke="var(--color-forest)"
              strokeDasharray="4 5"
              strokeWidth={1}
            />
            <text
              x={6}
              y={sliceY - 6}
              fontSize={12}
              fill="var(--color-forest)"
              fontWeight={600}
            >
              W
            </text>
            <text
              x={domeSize.width - 16}
              y={sliceY - 6}
              fontSize={12}
              fill="var(--color-forest)"
              fontWeight={600}
            >
              E
            </text>
            <text x={8} y={18} fontSize={12} fill="var(--color-ink-soft)">
              Map view (from above)
            </text>
          </g>

          {/* Connectors from map to profile */}
          {crossings.map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1={sliceY}
              y2={domeSize.height + 24 + lineY}
              stroke="var(--color-rock)"
              strokeDasharray="2 4"
              strokeWidth={1.2}
            />
          ))}

          {/* Side profile */}
          <g transform={`translate(0 ${domeSize.height + 24})`}>
            <rect
              width={domeSize.width}
              height={PROFILE_HEIGHT}
              fill="var(--color-paper-deep)"
            />
            <path d={groundPath} fill="var(--color-sage-pale)" />
            <path
              d={profilePath}
              fill="none"
              stroke="var(--color-forest)"
              strokeWidth={2}
            />
            <line
              x1={0}
              x2={domeSize.width}
              y1={lineY}
              y2={lineY}
              stroke="var(--color-rock)"
              strokeWidth={2}
            />
            {crossings.map((x) => (
              <circle
                key={x}
                cx={x}
                cy={lineY}
                r={5}
                fill="var(--color-rock)"
                stroke="var(--color-paper)"
                strokeWidth={2}
              />
            ))}
            <text x={8} y={18} fontSize={12} fill="var(--color-ink-soft)">
              Side profile, W to E
            </text>
            <text
              x={domeSize.width - 8}
              y={lineY - 6}
              fontSize={13}
              textAnchor="end"
              fill="var(--color-rock)"
              fontWeight={700}
            >
              {formatFeet(elevation)}
            </text>
          </g>
        </svg>
        <Caption>
          Fictional terrain. Contour interval 40 ft. The profile&apos;s height
          is exaggerated so the shape is easy to see.
        </Caption>
      </figure>
    </LessonLayout>
  );
}
