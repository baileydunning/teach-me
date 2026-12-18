import Image from "next/image";
import type { RefObject } from "react";
import { lessons } from "@/content/lessons";
import { welcomePhoto } from "@/content/photos";
import { Brand } from "./ui";

type Props = {
  headingRef: RefObject<HTMLHeadingElement | null>;
  onStart: () => void;
};

export default function Welcome({ headingRef, onStart }: Props) {
  return (
    <div className="flex min-h-screen flex-col">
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
          <Brand inverted />
          <div className="mt-auto max-w-3xl pt-24 pb-6">
            <p className="text-sm font-semibold tracking-wide text-[#f4c9b4] uppercase">
              Trip prep: the Needles District, Canyonlands
            </p>
            <h1
              id="welcome-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-3 font-serif text-5xl leading-[1.02] font-semibold text-paper outline-none sm:text-7xl"
            >
              Finding Your Way
            </h1>
            <p className="mt-4 font-serif text-xl text-paper/90 italic sm:text-2xl">
              Learn to read the landscape before you set foot on the trail.
            </p>
            <button
              type="button"
              onClick={onStart}
              className="mt-8 min-h-12 rounded-full bg-paper px-8 text-lg font-semibold text-forest transition-colors hover:bg-rock-pale"
            >
              Start exploring<span aria-hidden="true"> →</span>
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="max-w-prose text-lg leading-relaxed">
            You are planning your first overnight backpacking trip in the
            Needles District of Canyonlands National Park. You have a
            topographic map and a few weekends of daydreaming. What you do not
            have yet is a route.
          </p>
          <p className="mt-4 max-w-prose text-lg leading-relaxed">
            Before you head into the desert, you will learn to read the land
            from the map, trace a route on real trails, pick a campsite and plan
            your water. Every choice you make goes into your own trip plan at
            the end.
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
