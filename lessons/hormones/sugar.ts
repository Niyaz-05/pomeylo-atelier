/**
 * The blood sugar model: a teaching model of feedback, not a medical one. All amounts are made-up units
 * (100 = the usual level) and times are far shorter than in a body.
 * Idea: sugar enters the blood from food; the pancreas releases more insulin the higher the sugar is;
 * insulin makes cells take sugar out of the blood; as sugar falls, less insulin is released (feedback).
 */
export type Pancreas = 'healthy' | 'little';
export type Action = 'meal' | 'exercise' | 'dose';
export const LOW = 80, HIGH = 130;
/** Insulin the healthy pancreas releases at the usual level. */
const BASE = 0.15;
const TAKE = 25;

export interface Sugar {
  /** Sugar in the blood, model units. */
  level: number;
  /** Sugar still to come in from the last meals. */
  food: number;
  /** Insulin taken from outside that is still working. */
  dose: number;
  /** Seconds of exercise left. */
  active: number;
}
export const REST: Sugar = { level: 100, food: 0, dose: 0, active: 0 };

/** Insulin released by the person's own pancreas at this level. */
export const released = (level: number, pancreas: Pancreas) =>
  (pancreas === 'healthy' ? 1 : 0.1) * Math.min(1, Math.max(0, BASE + (level - 100) / 60));
export const insulin = (s: Sugar, pancreas: Pancreas) => released(s.level, pancreas) + s.dose;
export const zone = (level: number): 'low' | 'usual' | 'high' => (level < LOW ? 'low' : level > HIGH ? 'high' : 'usual');

export function act(s: Sugar, action: Action): Sugar {
  if (action === 'meal') return { ...s, food: Math.min(200, s.food + 110) };
  if (action === 'exercise') return { ...s, active: 5 };
  return { ...s, dose: Math.min(1.6, s.dose + 0.4) };
}

export function step(s: Sugar, dt: number, pancreas: Pancreas): Sugar {
  const absorbed = s.food * 0.35 * dt;
  const taken = TAKE * insulin(s, pancreas) * (s.level / 100) * dt;
  // The liver keeps giving out a little sugar, and more when the level is low.
  const liver = (TAKE * BASE + 0.35 * Math.max(0, 100 - s.level)) * dt;
  const used = s.active > 0 ? 7 * dt : 0;
  return {
    level: Math.min(260, Math.max(40, s.level + absorbed + liver - taken - used)),
    food: s.food - absorbed < 0.5 ? 0 : s.food - absorbed,
    dose: s.dose < 0.01 ? 0 : s.dose * Math.exp(-0.12 * dt),
    active: Math.max(0, s.active - dt),
  };
}

export type Goal = 'meal' | 'stays' | 'rescue';
export const GOALS: [Goal, string][] = [['meal', 'Healthy: eat, then settle'], ['stays', 'Little insulin: see it stay high'], ['rescue', 'Bring it down with insulin']];

/** What the student has seen happen, for the challenges. */
export interface Watch { ate: boolean; rose: boolean; highFor: number; dosed: boolean; done: Goal[] }
export const WATCH: Watch = { ate: false, rose: false, highFor: 0, dosed: false, done: [] };

export function watch(w: Watch, action: Action | null, before: Sugar, after: Sugar, dt: number, pancreas: Pancreas): Watch {
  const next = { ...w };
  const win = (g: Goal) => { if (!next.done.includes(g)) next.done = [...next.done, g]; };
  if (action === 'meal') next.ate = true;
  if (action === 'dose' && pancreas === 'little' && before.level > HIGH) next.dosed = true;
  if (next.ate && after.level > HIGH) { next.rose = true; next.highFor += dt; }
  if (pancreas === 'healthy' && next.rose && after.food < 20 && after.level < 115 && zone(after.level) === 'usual') win('meal');
  if (pancreas === 'little' && next.highFor >= 8) win('stays');
  if (zone(after.level) === 'low') next.dosed = false;
  if (next.dosed && after.food < 20 && after.level < 120 && zone(after.level) === 'usual') win('rescue');
  return next;
}

/** One sentence about what is happening now. */
export function story(s: Sugar, pancreas: Pancreas): string {
  const z = zone(s.level);
  if (z === 'low') return 'Sugar is too low. This can be dangerous.';
  if (z === 'high') {
    if (pancreas === 'little' && s.dose < 0.1) return 'High, but little insulin comes out, so it stays high.';
    return 'Sugar is high. Insulin helps cells take it in.';
  }
  if (s.active > 0) return 'Working muscles use up sugar.';
  if (s.food > 20) return 'Food is digested. Sugar enters the blood.';
  return 'Sugar is at its usual level.';
}
