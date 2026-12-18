"use client";

import { useEffect, useRef, useState } from "react";
import { COMPLETION_STEP, WELCOME_STEP, lessons } from "@/content/lessons";
import LessonShell from "./LessonShell";
import Welcome from "./Welcome";
import ContourLesson from "./lessons/ContourLesson";
import SlopeLesson, { type SlopeChoice } from "./lessons/SlopeLesson";
import LandformLesson, {
  initialMapQuiz,
  type FeatureId,
  type MapQuizState,
} from "./lessons/LandformLesson";
import CountLinesLesson from "./lessons/CountLinesLesson";

/** Shown for lessons whose code lands in a later commit. */
function NotYetBuilt() {
  return (
    <p className="max-w-prose rounded-sm border border-line bg-paper-deep p-4 leading-relaxed">
      This lesson is coming in the next commit.
    </p>
  );
}

/**
 * Owns all tutorial state. Every lesson's choices are lifted here so they
 * survive navigation and flow into the final trip plan.
 */
export default function Tutorial() {
  const [step, setStep] = useState(WELCOME_STEP);

  // Lesson 1
  const [elevation, setElevation] = useState(5120);
  const [run, setRun] = useState(600);
  const [slopeChoice, setSlopeChoice] = useState<SlopeChoice | null>(null);
  const [countAnswer, setCountAnswer] = useState<number | null>(null);
  // Lesson 2
  const [feature, setFeature] = useState<FeatureId>("summit");
  const [mapQuiz, setMapQuiz] = useState<MapQuizState>(initialMapQuiz);
  const [distanceAnswer, setDistanceAnswer] = useState<number | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the new heading on every step change so keyboard and screen
  // reader users land at the start of the new content.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [step]);

  const goTo = (next: number) =>
    setStep(Math.max(WELCOME_STEP, Math.min(COMPLETION_STEP, next)));

  const restart = () => {
    setElevation(5120);
    setRun(600);
    setSlopeChoice(null);
    setCountAnswer(null);
    setDistanceAnswer(null);
    setFeature("summit");
    setMapQuiz(initialMapQuiz);
    goTo(WELCOME_STEP);
  };

  if (step === WELCOME_STEP)
    return <Welcome headingRef={headingRef} onStart={() => goTo(1)} />;

  if (step === COMPLETION_STEP)
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-4xl font-semibold text-forest outline-none"
        >
          Your trip plan
        </h1>
        <div className="mt-6">
          <NotYetBuilt />
        </div>
        <button
          type="button"
          onClick={restart}
          className="mt-6 min-h-11 font-semibold text-forest underline underline-offset-4"
        >
          Start over
        </button>
      </main>
    );

  const lesson = lessons[step - 1];

  return (
    <LessonShell
      lesson={lesson}
      headingRef={headingRef}
      onNavigate={goTo}
      onBack={() => goTo(step - 1)}
      onContinue={() => goTo(step + 1)}
      continueLabel={
        step === lessons.length ? "See your trip plan" : "Continue"
      }
    >
      {lesson.id === "read" && (
        <div className="space-y-14">
          <ContourLesson
            elevation={elevation}
            onElevationChange={setElevation}
          />
          <div className="border-t border-line pt-10">
            <CountLinesLesson answer={countAnswer} onAnswer={setCountAnswer} />
          </div>
          <div className="border-t border-line pt-10">
            <SlopeLesson
              run={run}
              onRunChange={setRun}
              choice={slopeChoice}
              onChoose={setSlopeChoice}
            />
          </div>
        </div>
      )}
      {lesson.id === "needles" && (
        <LandformLesson
          feature={feature}
          onFeatureChange={setFeature}
          quiz={mapQuiz}
          onQuizChange={setMapQuiz}
          distanceAnswer={distanceAnswer}
          onDistanceAnswer={setDistanceAnswer}
        />
      )}
      {(lesson.id === "route" ||
        lesson.id === "campsite" ||
        lesson.id === "desert") && <NotYetBuilt />}
    </LessonShell>
  );
}
