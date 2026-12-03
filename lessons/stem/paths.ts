/**
 * What moves in a stem, kept apart from the drawing so that it can be tested (docs/SYLLABUS.md, sections 7 and 8).
 * Speeds and times are model values for showing direction and order; none is a measurement.
 */
export type Time = 'day' | 'night';
export type Show = 'water' | 'food' | 'both';
export type Sink = 'roots' | 'tip' | 'both';
export interface Setting { time: Time; show: Show; sink: Sink }
export const START: Setting = { time: 'day', show: 'both', sink: 'both' };

export interface Flow {
  water: { shown: boolean; speed: number; gap: number; driver: 'pull' | 'push'; vapour: boolean };
  food: { shown: boolean; up: boolean; down: boolean };
}

/** Water only ever goes up. In daytime the leaves pull most; at night the push from the roots matters more. */
export function flow({ time, show, sink }: Setting): Flow {
  const day = time === 'day';
  const water = show !== 'food';
  const food = show !== 'water';
  return {
    water: { shown: water, speed: day ? 0.85 : 0.32, gap: day ? 0.42 : 0.72, driver: day ? 'pull' : 'push', vapour: water && day },
    food: { shown: food, up: food && sink !== 'roots', down: food && sink !== 'tip' },
  };
}

export const WATER_TEXT: Record<Time, string> = {
  day: 'Day: leaves lose water to the air. This pulls water up the xylem (transpiration pull).',
  night: 'Night: root cells take in minerals, water follows and is pushed up (root pressure). This push matters more now.',
};
export const FOOD_TEXT: Record<Sink, string> = {
  roots: 'Food moves down the phloem to the roots, which may store it.',
  tip: 'Food moves up the phloem to the growing shoot tip.',
  both: 'Food moves up and down in the phloem (translocation). This uses energy.',
};

export type PathId = 'root' | 'xylem' | 'leaf' | 'phloem' | 'tip';
export interface Trace { id: 'water' | 'store' | 'grow'; name: string; clue: string; stops: PathId[]; setting: Partial<Setting> }
export const TRACES: Trace[] = [
  { id: 'water', name: 'Water', clue: 'Water in the soil must reach a leaf.', stops: ['root', 'xylem', 'leaf'], setting: { show: 'water' } },
  { id: 'store', name: 'Store', clue: 'Food made in a leaf must be stored below ground.', stops: ['leaf', 'phloem', 'root'], setting: { show: 'food', sink: 'roots' } },
  { id: 'grow', name: 'Grow', clue: 'Food made in a leaf must feed the growing end.', stops: ['leaf', 'phloem', 'tip'], setting: { show: 'food', sink: 'tip' } },
];

export interface Progress { trace: number; step: number; wrong: PathId | null }
export const BEGIN: Progress = { trace: 0, step: 0, wrong: null };

/** One tap while tracing: the next stop moves on, anything else is named as wrong. */
export function tap(p: Progress, id: string | null): Progress {
  const trace = TRACES[p.trace];
  if (!trace || !id || p.step >= trace.stops.length) return p;
  if (id === trace.stops[p.step]) return { ...p, step: p.step + 1, wrong: null };
  return { ...p, wrong: id as PathId };
}
export const traced = (p: Progress) => !!TRACES[p.trace] && p.step >= TRACES[p.trace]!.stops.length;
export const nextTrace = (p: Progress): Progress => (traced(p) ? { trace: p.trace + 1, step: 0, wrong: null } : p);

/* ---------- the red water test ---------- */
export type Guess = 'xylem' | 'phloem' | 'all';
export const ANSWER: Guess = 'xylem';

const unit = (v: number) => Math.min(1, Math.max(0, v));
/**
 * `time` runs from 0 (just put in) to 100 (a long while). `rise` is how far up the stem the colour has
 * climbed (0 to 1), `leaves` how far it has spread into the leaf veins. Only xylem is ever coloured.
 */
export function dye(time: number) {
  const rise = unit(time / 70), leaves = unit((time - 62) / 38);
  return { rise, leaves, phloem: 0 };
}
/** A slice at height `cut` (0 bottom, 1 top of the stem) shows red dots once the colour has passed it. */
export const redAt = (time: number, cut: number) => time > 0 && dye(time).rise >= cut;

/* ---------- bending ---------- */
export type Light = 'left' | 'above' | 'right' | 'tipped';
/**
 * How a young shoot turns after `time` (0 to 100). `bend` is the angle of its tip from the line it started
 * along, in radians, positive towards the right. A pot tipped on its side starts with the shoot lying to the
 * right, in the dark, and the shoot turns upward, away from gravity.
 */
export function bend(light: Light, time: number) {
  const t = unit(time / 100), grown = t * t * (3 - 2 * t);
  const turn = light === 'left' ? -0.95 : light === 'right' ? 0.95 : light === 'tipped' ? -1.15 : 0;
  const angle = turn * grown || 0;
  /** The side that grows longer: away from the light, or underneath a tipped shoot. */
  const longer: 'left' | 'right' | 'under' | null = !angle ? null : light === 'left' ? 'right' : light === 'right' ? 'left' : 'under';
  return { angle, longer, start: light === 'tipped' ? Math.PI / 2 : 0 };
}
export const BEND_TEXT: Record<Light, string> = {
  left: 'The shaded right side grows longer, so the shoot bends left, towards the light.',
  right: 'The shaded left side grows longer, so the shoot bends right, towards the light.',
  above: 'The light is straight above, so both sides grow alike and the shoot stays straight.',
  tipped: 'Even in the dark, a tipped shoot usually turns upward, away from the pull of gravity.',
};
export const BEND_WAIT = 'Move the time slider and watch the shoot.';
export type BendGoal = 'left' | 'right' | 'tipped';
/** The goal a setting has met: a clear bend one way or the other, or a tipped shoot turned up. */
export function bendMet(light: Light, time: number): BendGoal | null {
  return light !== 'above' && Math.abs(bend(light, time).angle) > 0.7 ? light : null;
}
