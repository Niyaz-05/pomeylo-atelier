/**
 * How urine is made on the "Urine" page. A model that shows a pattern, not a measurement.
 * From the book: liquid is filtered from a bunch of capillaries into a cup; along the tube glucose, amino
 * acids, salts and much water are taken back; how much water is taken back depends on the spare water in
 * the body and on the dissolved waste to be removed. The shares below only set how many dots take which way.
 */
export type Water = 'short' | 'enough' | 'spare';
export type Waste = 'usual' | 'extra';
export interface Setting { water: Water; waste: Waste; takeBack: boolean }

export type Substance = 'water' | 'food' | 'salt' | 'urea' | 'cell' | 'protein';
export interface Kind {
  id: Substance; name: string; short: string; colour: string;
  /** Small enough to pass out of the capillaries into the cup. */
  filtered: boolean;
  /** Dots of this kind in the picture. */
  dots: number;
  beyond?: boolean;
}
export const KINDS: Kind[] = [
  { id: 'water', name: 'Water', short: 'Water', colour: '#4fb4ff', filtered: true, dots: 66 },
  { id: 'food', name: 'Glucose and amino acids', short: 'Glucose, amino acids', colour: '#ffd23c', filtered: true, dots: 18 },
  { id: 'salt', name: 'Salts', short: 'Salts', colour: '#ffffff', filtered: true, dots: 18 },
  { id: 'urea', name: 'Urea (waste)', short: 'Urea', colour: '#b6ef45', filtered: true, dots: 18 },
  { id: 'cell', name: 'Red blood cells', short: 'Blood cells', colour: '#e0342c', filtered: false, dots: 16 },
  { id: 'protein', name: 'Large proteins', short: 'Proteins', colour: '#d07cff', filtered: false, dots: 9, beyond: true },
];

/** Of every three dots of a small substance, two leave the blood in the cup and one flows past. */
export const filteredDots = (k: Kind) => (k.filtered ? Math.round((k.dots * 2) / 3) : 0);

/** The share of the filtered amount that goes back into the blood. */
export function takenBack(id: Substance, { water, waste, takeBack }: Setting): number {
  if (!takeBack) return 0;
  if (id === 'food') return 1;
  // Extra salt is waste too: more of it stays in the tube.
  if (id === 'salt') return waste === 'extra' ? 0.58 : 0.83;
  if (id === 'urea') return 0.33;
  if (id !== 'water') return 0;
  // More dissolved waste needs more water to carry it out.
  return { short: 0.95, enough: 0.86, spare: 0.66 }[water] - (waste === 'extra' ? 0.07 : 0);
}

/** How many dots of a substance end up back in the blood and in the urine. */
export function fate(k: Kind, setting: Setting) {
  const filtered = filteredDots(k);
  const back = Math.round(filtered * takenBack(k.id, setting));
  return { filtered, back, urine: filtered - back };
}

export type Amount = 'tiny' | 'small' | 'normal' | 'large' | 'flood';
export const AMOUNT: Record<Amount, string> = { tiny: 'Very little urine', small: 'A little urine', normal: 'A normal amount of urine', large: 'A lot of urine', flood: 'Far too much urine' };

export function urine(setting: Setting): { amount: Amount; strength: string } {
  if (!setting.takeBack) return { amount: 'flood', strength: 'Full of useful things' };
  const extra = setting.waste === 'extra';
  if (setting.water === 'short') return { amount: extra ? 'small' : 'tiny', strength: 'Strong (darker)' };
  if (setting.water === 'enough') return { amount: extra ? 'large' : 'normal', strength: 'In between' };
  return { amount: 'large', strength: 'Weak (paler)' };
}

export function explain(setting: Setting): { head: string; why: string } {
  const { water, waste, takeBack } = setting;
  if (!takeBack) return { head: 'Useful things are lost', why: 'With no taking back, glucose, amino acids, salts and water all leave in the urine. A real body could not survive this.' };
  const head = AMOUNT[urine(setting).amount];
  const base = water === 'short' ? 'The body is short of water, so the tube takes back almost all of it.'
    : water === 'spare' ? 'The body has water to spare, so less is taken back and more leaves.'
      : 'Most of the water is taken back; the rest leaves with the wastes.';
  return { head, why: waste === 'extra' ? `${base} The extra salt leaves too, and needs water to carry it.` : base };
}

/** Whether a substance is found in the urine of this model. */
export function inUrine(k: Kind, setting: Setting): 'No' | 'Yes' | 'Some' {
  const f = fate(k, setting);
  if (!f.urine) return 'No';
  return k.id === 'urea' || !setting.takeBack ? 'Yes' : 'Some';
}

export type Goal = 'save' | 'flush' | 'lost';
/** Which challenges the present set-up completes. */
export function goals({ water, waste, takeBack }: Setting): Goal[] {
  if (!takeBack) return ['lost'];
  if (water === 'short' && waste === 'usual') return ['save'];
  if (water === 'spare') return ['flush'];
  return [];
}
