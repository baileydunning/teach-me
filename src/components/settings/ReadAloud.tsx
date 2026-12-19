"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const supported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/** Text blocks worth reading, in page order. Buttons, hidden and decorative content are skipped. */
const READABLE =
  "h1, h2, h3, p, li, dt, dd, legend, figcaption, caption, th, td";

function collect(root: HTMLElement): string[] {
  return [...root.querySelectorAll<HTMLElement>(READABLE)]
    .filter(
      (el) =>
        !el.closest(
          "[aria-hidden='true'], button, dialog, header, nav, footer, .leaflet-container, .sr-only, [data-no-read]",
        ) &&
        // Skip blocks nested in another readable block, so nothing is read twice.
        !el.parentElement?.closest(READABLE) &&
        el.offsetParent !== null,
    )
    .map((el) => el.innerText.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/**
 * Reads the current screen's text aloud with the browser's built-in voice.
 * `targetId` is the element whose text is read. Stops on unmount (when the step changes).
 */
export default function ReadAloud({
  targetId,
  inverted = false,
}: {
  targetId: string;
  inverted?: boolean;
}) {
  const canSpeak = useSyncExternalStore(noop, supported, () => false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!canSpeak) return null;

  const start = () => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const blocks = collect(root);
    blocks.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      if (i === blocks.length - 1) u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(blocks.length > 0);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      aria-pressed={speaking}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold ${
        inverted
          ? "border-white/50 text-white hover:bg-white/15"
          : "border-line text-forest hover:border-forest"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {speaking ? (
          <rect x="6" y="6" width="12" height="12" rx="1.5" />
        ) : (
          <>
            <path d="M11 5 6 9H3v6h3l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        )}
      </svg>
      {speaking ? "Stop reading" : "Read aloud"}
    </button>
  );
}
