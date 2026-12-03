/**
 * The growth model: which part of a young stem gets longer or thicker when each kind of meristem works.
 * It shows where growth happens, not real rates: lengths are in model units.
 */
export const NODES = [1.25, 2.45] as const;
/** The short stretch just above each node where the node (intercalary) meristem adds length. */
export const ZONE = 0.3;
export const TIP = 3.6;
/** Where the tip is cut off: above the upper node's growing stretch. */
export const CUT = 3.1;
export const WEEKS = 4;
const RATE = { apical: 0.3, intercalary: 0.14, lateral: 0.17 };

export interface Garden { weeks: number; apical: boolean; lateral: boolean; intercalary: boolean; cut: boolean }
export const FRESH: Garden = { weeks: 0, apical: true, lateral: true, intercalary: true, cut: false };

export function grow({ weeks, apical, lateral, intercalary, cut }: Garden) {
  const stretch = intercalary ? weeks * RATE.intercalary : 0;
  /** Where a point that started at height `y` is now. A point rises only by the growth below it. */
  const move = (y: number) => y + stretch * NODES.reduce((sum, n) => sum + Math.min(1, Math.max(0, (y - n) / ZONE)), 0);
  const start = cut ? CUT : TIP;
  const tipGrowth = apical && !cut ? weeks * RATE.apical : 0;
  const height = move(start) + tipGrowth;
  const girth = 1 + (lateral ? weeks * RATE.lateral : 0);
  return {
    move, height, tipGrowth, girth,
    /** How much longer the leaves have grown from their bases. */
    leaf: 1 + (intercalary ? weeks * 0.07 : 0),
    taller: Math.round((height / start - 1) * 100),
    thicker: Math.round((girth - 1) * 100),
  };
}

export const GOALS = [
  { id: 'thick', name: 'Thicker only', clue: 'Make the stem thicker without making it any longer.' },
  { id: 'cut', name: 'Longer, no tip', clue: 'Cut off the tip, and still make the stem longer.' },
] as const;
export type GoalId = (typeof GOALS)[number]['id'];

export function met(garden: Garden): GoalId[] {
  const g = grow(garden);
  const out: GoalId[] = [];
  if (g.thicker > 0 && g.taller === 0) out.push('thick');
  if (garden.cut && g.taller > 0) out.push('cut');
  return out;
}

/** What is happening, in plain words. */
export function story(garden: Garden): string {
  if (!garden.weeks) return 'Move the weeks slider to let the plant grow.';
  const tip = garden.apical && !garden.cut;
  const where = [tip && 'at the tip', garden.intercalary && 'just above the nodes'].filter(Boolean).join(' and ');
  const long = where ? `It grows longer ${where}.` : 'It gets no longer.';
  return `${long} ${garden.lateral ? 'It grows thicker from the sides.' : 'It gets no thicker.'}`;
}
