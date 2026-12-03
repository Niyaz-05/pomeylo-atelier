/**
 * How the seed on the "Sprouting" page behaves. It shows a pattern, not a measurement:
 *  - a seed needs water, air and a suitable temperature to germinate (the book);
 *  - while germinating it respires and gives out carbon dioxide (the book).
 * A seed that lacks any one of the three is shown as it started. The waiting time is counted in
 * photo stages, not in days: the days were not recorded with the photograph.
 */
export const NEEDS = ['water', 'air', 'warmth'] as const;
export type Need = (typeof NEEDS)[number];
export type Setup = Record<Need, boolean>;

/** The last photo stage (stages run from 0, the dry seed, to this). */
export const LAST = 6;

export const missing = (setup: Setup): Need[] => NEEDS.filter((n) => !setup[n]);

/** Which photo stage the seed has reached after waiting `wait` steps (0 to LAST). */
export function stageOf(setup: Setup, wait: number): number {
  return missing(setup).length ? 0 : Math.min(LAST, Math.max(0, Math.round(wait)));
}

export const STAGE_TEXT: { head: string; why: string }[] = [
  { head: 'Dry seed', why: 'The young plant inside is waiting.' },
  { head: 'Root comes out', why: 'The seed has sprouted (germination). The tiny root (radicle) comes out first.' },
  { head: 'Root grows', why: 'The root grows longer and branches.' },
  { head: 'Shoot lifts the seed', why: 'A long stalk carries the two seed leaves (cotyledons) upwards.' },
  { head: 'First leaf shows', why: 'A small green leaf opens out from between the seed leaves.' },
  { head: 'Shoot grows taller', why: 'The young leaves are raised higher. The seed leaves are getting thinner.' },
  { head: 'Seedling', why: 'A young plant with roots and green leaves (seedling).' },
];

const WITHOUT: Record<Need, string> = {
  water: 'It has no water.',
  air: 'It has no air, so it cannot breathe (respire).',
  warmth: 'It is too cold.',
};

export function explain(setup: Setup, wait: number): { head: string; why: string } {
  if (wait <= 0) return { head: 'Just set up', why: 'Nothing has had time to happen. Move “Waiting time”.' };
  const lacks = missing(setup);
  if (lacks.length) return { head: 'Not sprouting', why: `${lacks.map((n) => WITHOUT[n]).join(' ')} The seed does not germinate.` };
  return STAGE_TEXT[stageOf(setup, wait)]!;
}

export type Goal = 'seedling' | Need;
/**
 * Which challenges the present set-up completes. Each needs the whole wait. A fair test takes away
 * exactly one thing, so that the result can be blamed on it.
 */
export function goals(setup: Setup, wait: number): Goal[] {
  if (wait < LAST) return [];
  const lacks = missing(setup);
  if (!lacks.length) return ['seedling'];
  return lacks.length === 1 ? [lacks[0]!] : [];
}
