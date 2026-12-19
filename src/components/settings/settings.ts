"use client";

import { useSyncExternalStore } from "react";
import type { Units } from "@/lib/units";
import { SETTINGS_STORAGE_KEY as STORAGE_KEY } from "./noFlash";

export type Theme = "system" | "light" | "dark";
export type TextSize = "normal" | "large" | "larger";

export type Settings = {
  theme: Theme;
  textSize: TextSize;
  contrast: boolean;
  readableFont: boolean;
  units: Units;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  textSize: "normal",
  contrast: false,
  readableFont: false,
  units: "imperial",
};

function read(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    // Storage can be blocked (private modes, embedded previews): fall back to defaults.
    return DEFAULT_SETTINGS;
  }
}

let current: Settings | null = null;
const listeners = new Set<() => void>();

function snapshot(): Settings {
  if (!current) current = read();
  return current;
}

/** Sets <html> attributes that the CSS keys off. Kept in step with the layout's inline script. */
export function applyToDocument(s: Settings) {
  const root = document.documentElement;
  const dark =
    s.theme === "dark" ||
    (s.theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.textSize = s.textSize;
  root.dataset.contrast = s.contrast ? "high" : "normal";
  root.dataset.font = s.readableFont ? "readable" : "default";
  root.style.colorScheme = dark ? "dark" : "light";
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...snapshot(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Not saved between visits, but still applied for this one.
  }
  applyToDocument(current);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Follow the system theme while "system" is chosen.
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => applyToDocument(snapshot());
  mq.addEventListener("change", onChange);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", onChange);
  };
}

/** The learner's display settings. The server render always uses the defaults. */
export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_SETTINGS);
}
