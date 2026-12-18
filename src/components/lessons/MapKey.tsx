import type { ReactNode } from "react";

type KeyItem = { name: string; symbol: ReactNode; meaning: string };

const blue = "#3b7bbf";
const brown = "var(--color-contour)";

const items: KeyItem[] = [
  {
    name: "Contour line",
    symbol: (
      <path
        d="M4 22c12-14 28-14 40 0s28 10 32 0"
        fill="none"
        stroke={brown}
        strokeWidth={1.2}
      />
    ),
    meaning:
      "Connects ground at the same elevation. Close together means steep; far apart means gentle.",
  },
  {
    name: "Index contour",
    symbol: (
      <>
        <path
          d="M4 22c12-14 28-14 40 0s28 10 32 0"
          fill="none"
          stroke={brown}
          strokeWidth={2.4}
        />
        <text x={36} y={14} fontSize={10} fontWeight={700} fill={brown}>
          5600
        </text>
      </>
    ),
    meaning:
      "Every fifth contour, drawn heavier and labeled with its elevation. Start counting from these.",
  },
  {
    name: "Blue dashed line",
    symbol: (
      <path
        d="M4 26c14-4 22-18 36-14s24 8 36 2"
        fill="none"
        stroke={blue}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
    ),
    meaning:
      "An intermittent stream or wash. It carries water only some of the time, and is usually dry in the Needles.",
  },
  {
    name: "Trail",
    symbol: (
      <path
        d="M4 26c14-4 22-18 36-14s24 8 36 2"
        fill="none"
        stroke="var(--color-forest)"
        strokeWidth={2.5}
        strokeDasharray="6 5"
      />
    ),
    meaning: "In this guide: a hiking trail from the curated Needles network.",
  },
  {
    name: "Spring",
    symbol: (
      <>
        <circle
          cx={22}
          cy={18}
          r={5}
          fill="none"
          stroke={blue}
          strokeWidth={2}
        />
        <path
          d="M27 18c8 0 12 6 22 6"
          fill="none"
          stroke={blue}
          strokeWidth={2}
        />
        <text x={40} y={14} fontSize={10} fontStyle="italic" fill={blue}>
          Spring
        </text>
      </>
    ),
    meaning:
      "Named in blue on the USGS map, and marked with a blue dot in this guide. Springs on maps can dry up, so a spring is never a promise of water.",
  },
  {
    name: "Shaded relief",
    symbol: (
      <>
        <path d="M4 30 L28 8 L52 30 Z" fill="#d9d4c7" />
        <path d="M28 8 L52 30 L40 30 Z" fill="#9c958a" />
      </>
    ),
    meaning:
      "Shadows drawn as if light came from the upper left, so ridges, cliffs and canyons stand out.",
  },
  {
    name: "Trailhead",
    symbol: (
      <circle
        cx={40}
        cy={18}
        r={8}
        fill="var(--color-paper)"
        stroke="var(--color-forest)"
        strokeWidth={2.5}
      />
    ),
    meaning:
      "In this guide: where a trip can start and end. A complete route returns to one.",
  },
  {
    name: "Campsite",
    symbol: (
      <>
        <rect
          x={22}
          y={8}
          width={36}
          height={20}
          rx={3}
          fill="var(--color-paper)"
          stroke="var(--color-forest)"
          strokeWidth={2}
        />
        <text
          x={40}
          y={22}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="var(--color-forest)"
        >
          CP1
        </text>
      </>
    ),
    meaning:
      "In this guide: a designated backpacking site, labeled with its NPS code.",
  },
];

/** A legend for the real map, shown before learners are asked to read it. */
export default function MapKey() {
  return (
    <section
      aria-labelledby="map-key-heading"
      className="border-t border-line pt-10"
    >
      <h2
        id="map-key-heading"
        className="font-serif text-2xl font-semibold text-forest"
      >
        Read the map key
      </h2>
      <p className="mt-2 max-w-prose leading-relaxed text-ink-soft">
        Real topographic maps add more than contours. Every symbol below appears
        on the map of the Needles further down.
      </p>
      <dl className="mt-6 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.name} className="bg-paper p-4">
            <svg
              width="80"
              height="36"
              viewBox="0 0 80 36"
              aria-hidden="true"
              className="mb-2"
            >
              {item.symbol}
            </svg>
            <dt className="font-semibold">{item.name}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-ink-soft">
              {item.meaning}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
