"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import {
  featureChoices,
  featureLabel,
  mapPrompts,
  needlesSites,
  type SiteFeature,
} from "@/content/needles";
import {
  CONTOUR_INTERVAL_FT,
  canyonTerrain,
  featureSize,
  saddleTerrain,
  summitTerrain,
} from "@/content/terrains";
import { buildContours, type ElevationFn } from "@/lib/terrain";
import {
  Caption,
  ChoiceButton,
  Feedback,
  LessonLayout,
  Lead,
  TryThis,
} from "../ui";
import DistanceLesson from "./DistanceLesson";

// Leaflet touches `window`, so the map only ever renders in the browser.
const TopoMap = dynamic(() => import("../map/TopoMap"), {
  ssr: false,
  loading: () => (
    <div className="grid aspect-[4/3] w-full place-items-center rounded-sm border border-line bg-paper-deep sm:aspect-[16/10]">
      <p className="text-sm text-ink-soft">Loading map…</p>
    </div>
  ),
});

export type FeatureId = "summit" | "canyon" | "saddle";

type FeatureStudy = {
  id: FeatureId;
  name: string;
  fn: ElevationFn;
  rule: string;
  detail: string;
  alt: string;
};

const studies: FeatureStudy[] = [
  {
    id: "summit",
    name: "Summit",
    fn: summitTerrain,
    rule: "Closed loops nested inside each other, rising toward the centre.",
    detail:
      "The smallest loop marks the top. In the Needles this might be a dome or the top of a butte.",
    alt: "Nested closed contour loops around a single high point in the centre.",
  },
  {
    id: "canyon",
    name: "Canyon",
    fn: canyonTerrain,
    rule: "Contour lines bend into V shapes. The V points uphill, up the canyon.",
    detail:
      "Water flows down the canyon, the opposite way the Vs point. Canyons in the Needles look like this on a map.",
    alt: "Contour lines bending into V shapes that point toward the top of the image, uphill, with the canyon floor running down the centre.",
  },
  {
    id: "saddle",
    name: "Saddle",
    fn: saddleTerrain,
    rule: "A low point between two higher areas, with loops on either side like an hourglass.",
    detail:
      "Saddles are often the easiest way across a ridge. Trails in the Needles squeeze through notches like this.",
    alt: "Two sets of closed loops, one on the left and one on the right, with a low pinched area between them in the centre.",
  },
];

function StudyAnnotations({ id }: { id: FeatureId }) {
  const text = {
    fontSize: 13,
    fontWeight: 700,
    fill: "var(--color-rock)",
  } as const;
  if (id === "summit")
    return (
      <>
        <path d="M150 103l6 10h-12z" fill="var(--color-rock)" />
        <text x={160} y={98} {...text}>
          Top
        </text>
      </>
    );
  if (id === "canyon")
    return (
      <>
        <line
          x1={150}
          y1={60}
          x2={150}
          y2={205}
          stroke="#4a7fa8"
          strokeWidth={2.5}
          strokeDasharray="7 5"
        />
        <path d="M144 196l6 12 6-12z" fill="#4a7fa8" />
        <text x={158} y={200} fontSize={12} fontWeight={600} fill="var(--color-water)">
          water flows down
        </text>
        <text x={160} y={30} {...text}>
          Vs point uphill
        </text>
      </>
    );
  return (
    <>
      <path
        d="M144 104l12 12M156 104l-12 12"
        stroke="var(--color-rock)"
        strokeWidth={3}
      />
      <text x={150} y={92} textAnchor="middle" {...text}>
        Saddle
      </text>
      <text
        x={70}
        y={114}
        textAnchor="middle"
        fontSize={12}
        fill="var(--color-ink-soft)"
      >
        higher
      </text>
      <text
        x={230}
        y={114}
        textAnchor="middle"
        fontSize={12}
        fill="var(--color-ink-soft)"
      >
        higher
      </text>
    </>
  );
}

export type MapQuizState = {
  promptIndex: number;
  answer: SiteFeature | null;
  solved: string[];
  hintOpen: boolean;
};

export const initialMapQuiz: MapQuizState = {
  promptIndex: 0,
  answer: null,
  solved: [],
  hintOpen: false,
};

type Props = {
  feature: FeatureId;
  onFeatureChange: (id: FeatureId) => void;
  quiz: MapQuizState;
  onQuizChange: (next: MapQuizState) => void;
  distanceAnswer: number | null;
  onDistanceAnswer: (miles: number) => void;
};

export default function LandformLesson({
  feature,
  onFeatureChange,
  quiz,
  onQuizChange,
  distanceAnswer,
  onDistanceAnswer,
}: Props) {
  const study = studies.find((s) => s.id === feature)!;
  const contours = useMemo(
    () => buildContours(study.fn, featureSize, CONTOUR_INTERVAL_FT, 3),
    [study],
  );

  const prompt = mapPrompts[quiz.promptIndex];
  const site = needlesSites.find((x) => x.id === prompt.siteId)!;
  const isCorrect = quiz.answer === site.feature;
  const allSolved = quiz.solved.length === mapPrompts.length;

  const answer = (choice: SiteFeature) => {
    const solved =
      choice === site.feature && !quiz.solved.includes(site.id)
        ? [...quiz.solved, site.id]
        : quiz.solved;
    onQuizChange({ ...quiz, answer: choice, solved });
  };

  const goToPrompt = (index: number) =>
    onQuizChange({
      ...quiz,
      promptIndex: index,
      answer: null,
      hintOpen: false,
    });
  const nextPrompt = () =>
    goToPrompt(mapPrompts.findIndex((p) => !quiz.solved.includes(p.siteId)));
  const selectSite = (id: string) =>
    goToPrompt(mapPrompts.findIndex((p) => p.siteId === id));

  return (
    <div className="space-y-14">
      {/* Part 1: simplified landform studies */}
      <section aria-labelledby="landforms-heading">
        <LessonLayout
          aside={
            <>
              <h2 id="landforms-heading" className="sr-only">
                Three landforms
              </h2>
              <Lead>
                Contour lines make patterns. Learn three of them and a map
                starts to look like a landscape.
              </Lead>
              <TryThis>
                Switch between the three landforms and compare their patterns.
              </TryThis>
              <div
                role="group"
                aria-label="Landform"
                className="grid grid-cols-3 gap-2"
              >
                {studies.map((s) => (
                  <ChoiceButton
                    key={s.id}
                    selected={s.id === feature}
                    onClick={() => onFeatureChange(s.id)}
                  >
                    <span className="w-full text-center font-semibold">
                      {s.name}
                    </span>
                  </ChoiceButton>
                ))}
              </div>
              <div
                aria-live="polite"
                className="fade-in space-y-2"
                key={study.id}
              >
                <h3 className="font-serif text-2xl font-semibold text-forest">
                  {study.name}
                </h3>
                <p className="leading-relaxed font-medium">{study.rule}</p>
                <p className="leading-relaxed text-ink-soft">{study.detail}</p>
              </div>
            </>
          }
        >
          <figure>
            <svg
              viewBox={`0 0 ${featureSize.width} ${featureSize.height}`}
              className="w-full rounded-sm border border-line bg-paper"
              role="img"
              aria-label={`${study.name}: ${study.alt}`}
            >
              {contours.map((c) => (
                <path
                  key={c.level}
                  d={c.path}
                  fill="none"
                  stroke="var(--color-contour)"
                  strokeWidth={c.index ? 1.8 : 1}
                />
              ))}
              <StudyAnnotations id={study.id} />
            </svg>
            <Caption>
              Simplified, fictional terrain. Contour interval 40 ft. Darker
              lines are every 200 ft.
            </Caption>
          </figure>
        </LessonLayout>
      </section>

      <DistanceLesson answer={distanceAnswer} onAnswer={onDistanceAnswer} />

      {/* Part 2: the real map */}
      <section
        aria-labelledby="needles-map-heading"
        className="border-t border-line pt-10"
      >
        <LessonLayout
          aside={
            <>
              <h2
                id="needles-map-heading"
                className="font-serif text-2xl font-semibold text-forest"
              >
                Now, the real Needles
              </h2>
              <p className="leading-relaxed text-ink-soft">
                This is the real USGS topographic map of the Needles, from
                Chesler Park west to the Colorado River. Before your trip, find
                four places you could pass and read what kind of ground they
                are.
              </p>

              <div className="rounded-sm border border-line bg-paper p-4">
                <p className="text-sm font-medium text-ink-soft">
                  Question {quiz.promptIndex + 1} of {mapPrompts.length}
                </p>
                <h3 className="mt-1 text-lg font-semibold">
                  {prompt.question}
                </h3>
                <p className="mt-1 text-sm text-ink-soft">
                  The place names are printed on the map. Read the lines around
                  them.
                </p>
                <div
                  role="group"
                  aria-label="What the contours show"
                  className="mt-3 grid gap-2"
                >
                  {featureChoices.map((c) => (
                    <ChoiceButton
                      key={c.id}
                      selected={quiz.answer === c.id}
                      onClick={() => answer(c.id)}
                    >
                      <span>{c.label}</span>
                    </ChoiceButton>
                  ))}
                </div>

                {!isCorrect && (
                  <div className="mt-3">
                    <button
                      type="button"
                      aria-expanded={quiz.hintOpen}
                      onClick={() =>
                        onQuizChange({ ...quiz, hintOpen: !quiz.hintOpen })
                      }
                      className="min-h-11 rounded-sm font-medium text-forest underline underline-offset-4"
                    >
                      {quiz.hintOpen ? "Hide hint" : "Show a hint"}
                    </button>
                    {quiz.hintOpen && (
                      <p className="mt-1 leading-relaxed">{prompt.hint}</p>
                    )}
                  </div>
                )}
              </div>

              <Feedback
                tone={
                  quiz.answer ? (isCorrect ? "correct" : "incorrect") : null
                }
                title={
                  quiz.answer
                    ? isCorrect
                      ? `Yes: ${site.name} is ${featureLabel[site.feature]}`
                      : "Not quite. Look again"
                    : undefined
                }
              >
                {quiz.answer && (
                  <>
                    {isCorrect ? (
                      <>
                        <p>{site.pattern}</p>
                        <p className="text-ink-soft">{site.tripNote}</p>
                      </>
                    ) : (
                      <p>{prompt.hint}</p>
                    )}
                    {isCorrect && !allSolved && (
                      <button
                        type="button"
                        onClick={nextPrompt}
                        className="mt-2 min-h-11 rounded-full border-2 border-forest px-5 font-semibold text-forest hover:bg-forest hover:text-paper"
                      >
                        Next place
                      </button>
                    )}
                    {isCorrect && allSolved && (
                      <p className="font-semibold">
                        That&apos;s all four places.
                      </p>
                    )}
                  </>
                )}
              </Feedback>

              <nav
                aria-label="Places on the map"
                className="flex flex-wrap gap-2"
              >
                {mapPrompts.map((p, i) => {
                  const place = needlesSites.find((x) => x.id === p.siteId)!;
                  return (
                    <button
                      key={p.siteId}
                      type="button"
                      onClick={() => goToPrompt(i)}
                      aria-current={i === quiz.promptIndex ? "true" : undefined}
                      className={`min-h-11 rounded-full border-2 px-4 text-sm font-medium ${
                        i === quiz.promptIndex
                          ? "border-forest bg-forest text-paper"
                          : "border-line hover:border-forest-soft"
                      }`}
                    >
                      {place.letter}: {place.name}
                      {quiz.solved.includes(place.id) && (
                        <span className="sr-only"> (done)</span>
                      )}
                      {quiz.solved.includes(place.id) && (
                        <span aria-hidden="true"> ✓</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </>
          }
        >
          <TopoMap
            sites={needlesSites}
            selectedId={site.id}
            onSelect={selectSite}
          />
          <details className="mt-3 rounded-sm border border-line p-3">
            <summary className="cursor-pointer font-semibold text-forest">
              Describe the map at each marker
            </summary>
            <ul className="mt-2 space-y-2 leading-relaxed">
              {needlesSites.map((place) => (
                <li key={place.id}>
                  <span className="font-semibold">
                    Marker {place.letter}, {place.name}:
                  </span>{" "}
                  {place.pattern}
                </li>
              ))}
            </ul>
          </details>
          <Caption>
            Basemap: USGS Topo from The National Map, with contours labeled in
            feet. Chesler Park and Elephant Hill locations from USGS GNIS; the
            Elephant Canyon and Lower Red Lake Canyon markers sit on those
            trails. For learning only, not for navigation.
          </Caption>
        </LessonLayout>
      </section>
    </div>
  );
}
