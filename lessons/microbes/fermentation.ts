/**
 * How the dough on the "Rise" page behaves. It shows a pattern, not a measurement:
 *  - yeast gives out carbon dioxide (and a little alcohol), and the gas makes dough rise (in the book);
 *  - yeast works slowly in the cold, well in warmth, and is killed by very hot water (beyond the book).
 * The numbers below only set how the picture moves; they are not real volumes or times.
 */
export type Warmth = 'cold' | 'warm' | 'hot';
export type Rise = 'none' | 'little' | 'lot';

/** How hard the yeast works at each warmth, 0 to 1. */
export const ACTIVITY: Record<Warmth, number> = { cold: 0.22, warm: 1, hot: 0 };
/** A rise (0 to 1) from here up counts as "risen a lot". */
export const LOT = 0.7;

/** `time` runs from 0 (just mixed) to 1 (a long wait). `gas` is how far the dough has risen, 0 to 1. */
export function ferment(yeast: boolean, warmth: Warmth, time: number) {
  const t = Math.min(1, Math.max(0, time));
  const work = yeast ? ACTIVITY[warmth] : 0;
  // Fast at first, then slower, ending at exactly `work` after the long wait.
  const gas = (work * (1 - Math.exp(-2.5 * t))) / (1 - Math.exp(-2.5));
  const rise: Rise = gas >= LOT ? 'lot' : gas > 0.04 ? 'little' : 'none';
  return { gas, rise };
}

/** What to say about the dough now. */
export function explain(yeast: boolean, warmth: Warmth, time: number): { head: string; why: string } {
  const { rise } = ferment(yeast, warmth, time);
  if (time < 0.05) return { head: 'Just mixed', why: 'Nothing has had time to happen. Move “Waiting time”.' };
  if (!yeast) return { head: 'No rise', why: 'Without yeast no gas is given out here, so the dough stays as it was.' };
  if (warmth === 'hot') return { head: 'No rise', why: 'Very hot water has killed the yeast. Dead yeast gives out no gas.' };
  if (rise === 'lot') return { head: 'Risen a lot', why: 'Yeast gave out carbon dioxide. The gas is trapped as bubbles that swell the dough.' };
  if (warmth === 'cold') return { head: rise === 'none' ? 'No change yet' : 'Risen a little', why: 'In the cold, yeast works slowly, so there is little gas.' };
  return { head: rise === 'none' ? 'No change yet' : 'Rising', why: 'Yeast is giving out carbon dioxide. Wait longer.' };
}

export type Goal = 'rise' | 'control' | 'hot';
/** Which challenges the present set-up completes. Each needs the long wait, so that it is a fair test. */
export function goals(yeast: boolean, warmth: Warmth, time: number): Goal[] {
  if (time < 0.9) return [];
  const out: Goal[] = [];
  if (ferment(yeast, warmth, time).rise === 'lot') out.push('rise');
  if (!yeast && warmth === 'warm') out.push('control');
  if (yeast && warmth === 'hot') out.push('hot');
  return out;
}
