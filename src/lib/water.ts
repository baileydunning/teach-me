/**
 * Water planning for a desert backpacking trip.
 *
 * NPS guidance for Canyonlands backcountry trips: carry a minimum of 4 liters
 * (1 gallon) per person per day, and more when temperatures exceed 80 °F.
 * Water sources are unreliable, so this model assumes all water is carried
 * from the trailhead.
 */

export const NPS_MIN_LITERS_PER_DAY = 4;
export const LB_PER_LITER = 2.20462; // 1 L of water weighs 1 kg
export const NEEDLES_MAX_GROUP = 7; // backpacking group size limit per permit

export type WaterInput = {
  nights: number;
  people: number;
  litersPerPersonPerDay: number;
};

export type WaterPlan = {
  days: number;
  litersPerPerson: number;
  litersForGroup: number;
  poundsPerPerson: number;
  belowNpsMinimum: boolean;
};

/** An overnight trip covers one more day than it has nights. */
export function tripDays(nights: number): number {
  return Math.max(0, Math.floor(nights)) + 1;
}

export function planWater({ nights, people, litersPerPersonPerDay }: WaterInput): WaterPlan {
  const days = tripDays(nights);
  const litersPerPerson = days * litersPerPersonPerDay;
  return {
    days,
    litersPerPerson,
    litersForGroup: litersPerPerson * Math.max(1, Math.floor(people)),
    poundsPerPerson: litersPerPerson * LB_PER_LITER,
    belowNpsMinimum: litersPerPersonPerDay < NPS_MIN_LITERS_PER_DAY,
  };
}

export const formatPounds = (lb: number) => `${lb.toFixed(1)} lb`;
export const formatLiters = (l: number) => `${Number.isInteger(l) ? l : l.toFixed(1)} L`;
