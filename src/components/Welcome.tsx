import Image from "next/image";
import type { RefObject } from "react";
import { lessons } from "@/content/lessons";
import { welcomePhoto } from "@/content/photos";
import { Brand } from "./ui";
import SettingsButton from "./settings/SettingsButton";
import ReadAloud from "./settings/ReadAloud";

type Props = {
  headingRef: RefObject<HTMLHeadingElement | null>;
  onStart: () => void;
};

export default function Welcome({ headingRef, onStart }: Props) {
  return (
    <div id="welcome-screen" className="flex min-h-screen flex-col">
      <section
        className="relative isolate overflow-hidden bg-forest"
        aria-labelledby="welcome-title"
      >
        <Image
          src={welcomePhoto.src}
          alt={welcomePhoto.alt}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-pan -z-20 object-cover"
          style={{ objectPosition: welcomePhoto.focus }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#132119]/95 via-[#132119]/45 to-[#132119]/20"
        />

        <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Brand inverted />
            <SettingsButton inverted />
          </div>
          <div className="mt-auto max-w-3xl pt-24 pb-6">
            <p className="text-sm font-semibold tracking-wide text-[#f4c9b4] uppercase">
              Trip prep: the Needles District, Canyonlands
            </p>
            <h1
              id="welcome-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-3 font-serif text-5xl leading-[1.02] font-semibold text-snow outline-none sm:text-7xl"
            >
              Finding Your Way
            </h1>
            <p className="mt-4 font-serif text-xl text-snow/90 italic sm:text-2xl">
              Learn to read the landscape before you set foot on the trail.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="min-h-12 rounded-full bg-snow px-8 text-lg font-semibold text-[#22402f] transition-colors hover:bg-[#f1d9cc]"
              >
                Start exploring<span aria-hidden="true"> →</span>
              </button>
              <ReadAloud targetId="welcome-screen" inverted />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="max-w-prose text-lg leading-relaxed">
            You are planning an overnight backpacking trip in the Needles
            District of Canyonlands National Park. You have a topographic map,
            but no route yet.
          </p>
          <p className="mt-4 max-w-prose text-lg leading-relaxed">
            In five lessons you will learn to read the map, build a route on
            real trails, choose a campsite and plan your water. Your choices are
            combined into a trip plan at the end.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base text-ink-soft">
            <li>About 10 minutes</li>
            <li>No map experience needed</li>
            <li>Go at your own pace</li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-ink-soft uppercase">
            What you will learn
          </h2>
          <ol className="mt-3 space-y-3">
            {lessons.map((l) => (
              <li key={l.id} className="flex gap-3 border-b border-line pb-3">
                <span
                  aria-hidden="true"
                  className="font-serif text-xl font-semibold text-rock"
                >
                  {l.number}
                </span>
                <span>
                  <span className="font-medium">{l.title}.</span>{" "}
                  <span className="text-ink-soft">{l.objective}.</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </div>
  );
}
