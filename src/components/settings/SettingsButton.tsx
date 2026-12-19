"use client";

import { useId, useRef, type ReactNode } from "react";
import {
  updateSettings,
  useSettings,
  type Settings,
  type TextSize,
  type Theme,
} from "./settings";
import type { Units } from "@/lib/units";

function RadioGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  note,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  note?: ReactNode;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={note ? `${id}-note` : undefined}>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border-2 border-line bg-paper px-3 has-[:checked]:border-forest has-[:checked]:bg-sage-pale has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-rock"
          >
            <input
              type="radio"
              name={`${id}-${name}`}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="size-4 accent-[var(--color-forest)]"
            />
            {o.label}
          </label>
        ))}
      </div>
      {note && (
        <p id={`${id}-note`} className="mt-1.5 text-sm text-ink-soft">
          {note}
        </p>
      )}
    </fieldset>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={`${id}-desc`}
        className="mt-1 size-5 shrink-0 accent-[var(--color-forest)]"
      />
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <p id={`${id}-desc`} className="text-sm text-ink-soft">
          {description}
        </p>
      </div>
    </div>
  );
}

/** Gear button that opens the display settings. Shown in the header of every screen. */
export default function SettingsButton({
  inverted = false,
}: {
  inverted?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const s = useSettings();
  const set = (patch: Partial<Settings>) => updateSettings(patch);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Display settings"
        title="Display settings"
        onClick={() => dialogRef.current?.showModal()}
        className={`grid size-11 shrink-0 place-items-center rounded-full border-2 ${
          inverted
            ? "border-white/50 text-white hover:bg-white/15"
            : "border-line text-forest hover:border-forest"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3.2" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.03z" />
        </svg>
      </button>

      {/* A native modal dialog: it traps focus, closes on Escape and returns focus to the gear. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-md border border-line bg-paper p-0 text-ink shadow-xl backdrop:bg-black/50"
      >
        <div className="max-h-[85vh] overflow-y-auto p-6">
          <div className="flex items-start justify-between gap-4">
            <h2
              id={titleId}
              className="font-serif text-2xl font-semibold text-forest"
            >
              Display settings
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 rounded-full border-2 border-line px-4 font-semibold text-forest hover:border-forest"
            >
              Done
            </button>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            Changes apply right away and are saved in this browser.
          </p>

          <div className="mt-5 space-y-6">
            <RadioGroup<Theme>
              legend="Theme"
              name="theme"
              value={s.theme}
              onChange={(theme) => set({ theme })}
              options={[
                { value: "system", label: "Match my device" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              note="The topographic maps stay light so their colors read correctly."
            />
            <RadioGroup<TextSize>
              legend="Text size"
              name="text"
              value={s.textSize}
              onChange={(textSize) => set({ textSize })}
              options={[
                { value: "normal", label: "Normal" },
                { value: "large", label: "Large" },
                { value: "larger", label: "Larger" },
              ]}
            />
            <Toggle
              label="High contrast"
              description="Darker text and borders, and thicker, stronger trail lines on the maps."
              checked={s.contrast}
              onChange={(contrast) => set({ contrast })}
            />
            <Toggle
              label="Easier-to-read font"
              description="Atkinson Hyperlegible, a typeface designed for readers with low vision."
              checked={s.readableFont}
              onChange={(readableFont) => set({ readableFont })}
            />
            <RadioGroup<Units>
              legend="Units"
              name="units"
              value={s.units}
              onChange={(units) => set({ units })}
              options={[
                { value: "imperial", label: "Miles and feet" },
                { value: "metric", label: "Kilometers and meters" },
              ]}
              note="Trip distances, climbs, the scale bar and water weight follow this. The practice diagrams and the USGS map contours stay in feet, as they are printed."
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
