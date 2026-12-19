"use client";

import { FT_PER_M, M_PER_MILE } from "@/lib/geo";
import { useSettings } from "../settings/settings";
import type { ElevationSample } from "@/lib/routes";
import { scaleLinear } from "@/lib/terrain";

type Props = {
  profile: ElevationSample[];
  /** Distances (m) where segments meet, drawn as faint dividers. */
  breaks?: number[];
  /** Optional marker, e.g. the campsite, as a distance along the route (m). */
  marker?: { distanceM: number; label: string };
  summary: string;
};

const W = 640;
const H = 200;
const PAD = { left: 52, right: 14, top: 14, bottom: 30 };

export default function ElevationProfile({
  profile,
  breaks = [],
  marker,
  summary,
}: Props) {
  const { units } = useSettings();
  if (profile.length < 2) return null;
  const metric = units === "metric";
  // Elevations in feet or meters, distances in miles or kilometers.
  const elevPerM = metric ? 1 : FT_PER_M;
  const distUnitM = metric ? 1000 : M_PER_MILE;
  const elevRound = metric ? 50 : 100;
  const totalM = profile[profile.length - 1][0];
  const elevFt = profile.map(([, e]) => e * elevPerM);
  const lo =
    Math.floor((Math.min(...elevFt) - elevRound * 0.4) / elevRound) * elevRound;
  const hi =
    Math.ceil((Math.max(...elevFt) + elevRound * 0.4) / elevRound) * elevRound;
  const x = scaleLinear([0, totalM], [PAD.left, W - PAD.right]);
  const y = scaleLinear([lo, hi], [H - PAD.bottom, PAD.top]);
  const line = profile
    .map(
      ([d], i) =>
        `${i ? "L" : "M"}${x(d).toFixed(1)} ${y(elevFt[i]).toFixed(1)}`,
    )
    .join("");
  const area = `${line}L${x(totalM)} ${H - PAD.bottom}L${PAD.left} ${H - PAD.bottom}Z`;

  const miles = totalM / distUnitM;
  const mileStep = miles > 12 ? 4 : miles > 8 ? 2 : miles > 3 ? 1 : 0.5;
  const mileTicks = Array.from(
    { length: Math.floor(miles / mileStep) + 1 },
    (_, i) => i * mileStep,
  );
  const ftStep = hi - lo > 8 * elevRound ? 2 * elevRound : elevRound;
  const ftTicks = Array.from(
    { length: Math.floor((hi - lo) / ftStep) + 1 },
    (_, i) => lo + i * ftStep,
  );

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full rounded-sm border border-line bg-paper"
        role="img"
        aria-label={summary}
      >
        {ftTicks.map((ft) => (
          <g key={ft}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(ft)}
              y2={y(ft)}
              stroke="var(--color-line)"
              strokeWidth={0.8}
            />
            <text
              x={PAD.left - 6}
              y={y(ft) + 4}
              textAnchor="end"
              fontSize={11}
              fill="var(--color-ink-soft)"
            >
              {ft.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        {breaks.map((b) => (
          <line
            key={b}
            x1={x(b)}
            x2={x(b)}
            y1={PAD.top}
            y2={H - PAD.bottom}
            stroke="var(--color-ink-soft)"
            strokeDasharray="2 4"
            strokeOpacity={0.5}
          />
        ))}
        <path d={area} fill="var(--color-sage-pale)" />
        <path
          d={line}
          fill="none"
          stroke="var(--color-forest)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {marker && (
          <g>
            <line
              x1={x(marker.distanceM)}
              x2={x(marker.distanceM)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--color-rock)"
              strokeWidth={2}
            />
            <text
              x={x(marker.distanceM) + 5}
              y={PAD.top + 12}
              fontSize={12}
              fontWeight={700}
              fill="var(--color-rock)"
            >
              {marker.label}
            </text>
          </g>
        )}
        {mileTicks.map((mi) => (
          <text
            key={mi}
            x={x(mi * distUnitM)}
            y={H - 10}
            textAnchor="middle"
            fontSize={11}
            fill="var(--color-ink-soft)"
          >
            {mi} {metric ? "km" : "mi"}
          </text>
        ))}
        <text
          x={8}
          y={PAD.top + 2}
          fontSize={10}
          fill="var(--color-ink-soft)"
          transform={`rotate(-90 8 ${PAD.top + 2})`}
          textAnchor="end"
        >
          {metric ? "meters" : "feet"}
        </text>
      </svg>
      <figcaption className="mt-1 text-xs text-ink-soft">
        Elevation profile from USGS 3DEP data, sampled about every 50 m. Height
        is exaggerated to show the shape.
      </figcaption>
    </figure>
  );
}
