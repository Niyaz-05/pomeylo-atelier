/**
 * The two models of the Blood lesson: blood left to separate, and a tiny leak being plugged.
 * Facts: docs/SYLLABUS.md section 12. The numbers here are teaching values, not measurements.
 */
export type Platelets = 'normal' | 'few';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

/* ---------------- separating ---------------- */
/** Rough shares of a tube of blood once separated (beyond the book). */
export const SHARE = { plasma: 0.55, middle: 0.01, red: 0.44 };

/** Heights, as shares of the filled tube, after spinning for `s` (0 to 1). */
export function layers(s: number) {
  const t = clamp(s);
  const plasma = SHARE.plasma * t, red = SHARE.red * t, middle = SHARE.middle * t;
  return { plasma, middle, red, mixed: 1 - plasma - middle - red };
}

export type Layer = 'plasma' | 'middle' | 'red';
export const LAYER_QUESTIONS: { id: string; q: string; answer: Layer }[] = [
  { id: 'oxygen', q: 'Which layer carries most of the oxygen?', answer: 'red' },
  { id: 'food', q: 'Which layer carries dissolved food and salts?', answer: 'plasma' },
  { id: 'clot', q: 'Where are the platelets, which help clotting?', answer: 'middle' },
];

/* ---------------- plugging a leak ---------------- */
export const STEPS = [
  { at: 0, name: 'Cut', text: 'The vessel wall has a tiny gap. Blood leaks out through it.' },
  { at: 0.25, name: 'Platelets stick', text: 'Platelets stick to the edges of the gap and to each other.' },
  { at: 0.55, name: 'Threads form', text: 'Fine threads (fibrin) form a net across the gap. Beyond the book.' },
  { at: 1, name: 'Plugged', text: 'The net traps red cells. This plug is a clot, and the leak stops.' },
];
/** Said instead of the last step when there are too few platelets. */
export const WEAK = { name: 'Weak plug', text: 'Too few platelets: the plug has holes, and blood still gets through.' };

export interface ClotState {
  /** Share of the platelet plug in place. */
  plug: number;
  /** Share of the thread net in place. */
  threads: number;
  /** Red cells caught in the net. */
  caught: number;
  /** How much still leaks, 1 = open gap, 0 = stopped. */
  leak: number;
  step: number;
}

export function clotAt(t: number, platelets: Platelets): ClotState {
  const supply = platelets === 'normal' ? 1 : 0.25;
  const plug = ramp(t, 0.05, 0.55) * supply;
  // With few platelets the net forms on a poor base and stays incomplete (a simplification).
  const threads = ramp(t, 0.35, 0.8) * (platelets === 'normal' ? 1 : 0.4);
  const caught = ramp(t, 0.55, 0.95) * threads;
  const leak = clamp(1 - plug * 0.5 - threads * 0.2 - caught * 0.3);
  const step = STEPS.reduce((at, s, i) => (t >= s.at - 1e-6 ? i : at), 0);
  return { plug, threads, caught, leak: leak < 0.005 ? 0 : leak, step };
}

export const leakWords = (leak: number) => (leak === 0 ? 'stopped' : leak > 0.9 ? 'leaking fast' : leak > 0.35 ? 'slowing down' : 'still leaking a little');

export type Goal = 'stopped' | 'few';
export function reach(done: Goal[], t: number, platelets: Platelets): Goal[] {
  const found: Goal | null = platelets === 'normal' && clotAt(t, platelets).leak === 0 ? 'stopped' : platelets === 'few' && t >= 1 ? 'few' : null;
  return found && !done.includes(found) ? [...done, found] : done;
}
