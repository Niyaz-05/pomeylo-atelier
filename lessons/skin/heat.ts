/**
 * How skin answers to heat, cold and fright. A simple pattern, not a measurement: the numbers only say
 * which way each thing changes, and are chosen to be seen.
 */
export interface Day { /** Temperature of the air, °C. */ air: number; running: boolean; fright: boolean }
export const CALM: Day = { air: 24, running: false, fright: false };
export const AIR = { min: 5, max: 40 } as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function respond({ air, running, fright }: Day) {
  /** −1 very cold … 0 comfortable … 1 very hot. */
  const heat = clamp((air - 24) / 14 + (running ? 0.7 : 0), -1, 1);
  return {
    heat,
    /** −1 blood vessels near the surface narrowest … 1 widest. Fright narrows them. */
    vessels: clamp((Math.abs(heat) < 0.2 ? 0 : heat) - (fright ? 0.7 : 0), -1, 1),
    /** 0 no sweat … 1 a lot. */
    sweat: clamp((heat - 0.15) / 0.75, 0, 1),
    /** 0 hairs flat … 1 goosebumps. */
    bumps: clamp((-heat - 0.35) / 0.4, 0, 1),
  };
}
export type Response = ReturnType<typeof respond>;

export const words = (r: Response) => ({
  blood: r.vessels > 0.15 ? 'more than usual' : r.vessels < -0.15 ? 'less than usual' : 'as usual',
  sweat: r.sweat > 0.6 ? 'a lot' : r.sweat > 0 ? 'some' : 'hardly any',
  bumps: r.bumps > 0 ? 'yes' : 'no',
});

export function story(day: Day): string {
  const r = respond(day);
  const out: string[] = [];
  if (r.sweat > 0) out.push('Sweat dries and cools the skin.');
  if (r.vessels > 0.15) out.push('Wider vessels lose more heat.');
  if (r.vessels < -0.15) out.push(day.fright && r.heat > -0.2 ? 'In fright, adrenaline reduces blood flow to the skin: a person can look pale.' : 'Narrow vessels keep warm blood deeper.');
  if (r.bumps > 0) out.push('Hairs are pulled up: goosebumps.');
  return out.join(' ') || 'Comfortable: nothing much needs to change.';
}

export const GOALS = [
  { id: 'sweat', name: 'Sweating', clue: 'Make the skin sweat a lot.' },
  { id: 'bumps', name: 'Goosebumps', clue: 'Raise goosebumps.' },
  { id: 'pale', name: 'Pale, not cold', clue: 'Reduce the blood flow with the air at 20 °C or more.' },
] as const;
export type GoalId = (typeof GOALS)[number]['id'];

export function met(day: Day): GoalId[] {
  const r = respond(day);
  const out: GoalId[] = [];
  if (r.sweat > 0.6) out.push('sweat');
  if (r.bumps > 0) out.push('bumps');
  if (r.vessels < -0.15 && day.air >= 20) out.push('pale');
  return out;
}
