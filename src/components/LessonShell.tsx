import Image from "next/image";
import type { ReactNode, RefObject } from "react";
import { lessons, type LessonMeta } from "@/content/lessons";
import { lessonPhotos } from "@/content/photos";
import { Brand } from "./ui";
import SettingsButton from "./settings/SettingsButton";
import ReadAloud from "./settings/ReadAloud";

type Props = {
  lesson: LessonMeta;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onNavigate: (step: number) => void;
  onBack: () => void;
  onContinue: () => void;
  continueLabel: string;
  children: ReactNode;
};

export default function LessonShell({
  lesson,
  headingRef,
  onNavigate,
  onBack,
  onContinue,
  continueLabel,
  children,
}: Props) {
  const photo = lessonPhotos[lesson.id];
  return (
    <div id="lesson-screen" className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to lesson content
      </a>
      <header className="border-b border-line/80 bg-paper/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate(0)}
            className="rounded-sm text-left"
            aria-label="Finding Your Way, back to the start"
          >
            <Brand />
          </button>

          <div className="flex items-center gap-2">
            <nav aria-label="Lessons">
              <ol className="flex items-center gap-1.5">
                {lessons.map((l) => {
                  const current = l.id === lesson.id;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate(l.number)}
                        aria-current={current ? "step" : undefined}
                        className={`flex min-h-11 items-center gap-2 rounded-sm px-2 text-sm transition-colors ${
                          current
                            ? "text-forest"
                            : "text-ink-soft hover:text-forest"
                        }`}
                      >
                        {/* The accessible name is the visible number and short title, then the
                            full title for screen readers (so it matches what is seen, WCAG 2.5.3). */}
                        <span
                          className={`grid size-7 place-items-center rounded-full border text-xs font-semibold ${
                            current
                              ? "border-forest bg-forest text-paper"
                              : l.number < lesson.number
                                ? "border-forest-soft text-forest-soft"
                                : "border-line text-ink-soft"
                          }`}
                        >
                          {l.number}
                        </span>
                        <span
                          className={`hidden md:inline ${current ? "font-semibold" : ""}`}
                        >
                          {" "}
                          {l.shortTitle}
                        </span>
                        <span className="sr-only">
                          : lesson {l.number}, {l.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <SettingsButton />
          </div>
        </div>
      </header>

      <section
        className="relative isolate overflow-hidden bg-forest"
        aria-labelledby="lesson-title"
      >
        <Image
          key={lesson.id}
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-pan -z-20 object-cover"
          style={{ objectPosition: photo.focus }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#132119]/90 via-[#132119]/55 to-[#132119]/0 md:via-[#132119]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#132119]/60 via-transparent to-transparent"
        />
        <div className="mx-auto flex min-h-[15rem] max-w-6xl flex-col justify-end px-4 pt-20 pb-7 sm:min-h-[19rem] sm:px-6 lg:min-h-[22rem]">
          <p className="text-sm font-semibold tracking-wide text-[#f4c9b4] uppercase">
            Lesson {lesson.number} of {lessons.length}
          </p>
          <h1
            id="lesson-title"
            ref={headingRef}
            tabIndex={-1}
            className="mt-1 font-serif text-4xl leading-tight font-semibold text-snow outline-none sm:text-5xl"
          >
            {lesson.title}
          </h1>
          <p className="mt-3 max-w-2xl font-serif text-lg leading-relaxed text-snow/90 italic sm:text-xl">
            <span className="sr-only">Your trip: </span>
            {lesson.story}
          </p>
          <div className="mt-4">
            <ReadAloud targetId="lesson-screen" inverted />
          </div>
        </div>
      </section>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-10 outline-none sm:px-6 sm:pt-10"
      >
        <div>{children}</div>
      </main>

      <footer className="border-t border-line/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="min-h-11 rounded-sm px-3 font-medium text-forest underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">← </span>Back
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="min-h-11 rounded-full bg-forest px-6 font-semibold text-paper transition-colors hover:bg-forest-soft"
          >
            {continueLabel}
            <span aria-hidden="true"> →</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
