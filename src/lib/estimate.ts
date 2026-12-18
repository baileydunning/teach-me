/**
 * Multiple-choice estimates: the real value plus two clearly different
 * distractors, so a learner who reads the scale bar or counts contour lines
 * roughly can still pick the right one.
 */

export type EstimateKind = "distance" | "elevation";

const round1 = (v: number) => Math.round(v * 10) / 10;
const round10 = (v: number) => Math.round(v / 10) * 10;

/** The value shown as the right answer: miles to 0.1, feet to the nearest 10. */
export function roundedActual(actual: number, kind: EstimateKind): number {
  return kind === "distance" ? Math.max(0.1, round1(actual)) : round10(actual);
}

/** Three distinct options in ascending order, one of which is `roundedActual`. */
export function estimateChoices(actual: number, kind: EstimateKind): number[] {
  const a = roundedActual(actual, kind);
  let options: number[];
  if (kind === "distance") {
    const low = round1(a * 0.5);
    options =
      low >= 0.1 && low < a
        ? [low, a, round1(a * 2)]
        : [a, round1(a * 2), round1(a * 3)];
  } else {
    const step = Math.max(100, round10(a * 0.6));
    options =
      a - step >= 0 && a >= 100
        ? [a - step, a, a + step]
        : [a, a + step, a + 2 * step];
  }
  return [...new Set(options)].sort((x, y) => x - y);
}
