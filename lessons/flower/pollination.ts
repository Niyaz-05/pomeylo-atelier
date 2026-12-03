/**
 * Pollination to seed, as far as the book tells it: pollen reaches the stigma, a tube grows down the
 * style, the male and female cells join, and the ovule becomes a seed inside a fruit.
 * `time` runs from 0 to 1. It shows the order of events, not real hours or days.
 */
export type Source = 'self' | 'same-plant' | 'other-plant' | 'none';
export type Step = 'ready' | 'travel' | 'pollinated' | 'tube' | 'fertilised' | 'seed' | 'nothing';
export type Goal = 'self' | 'cross' | 'same' | 'control';

/** Moments on the 0 to 1 time line. */
export const LANDS = 0.2, GROWS = 0.28, REACHES = 0.6, JOINS = 0.66, RIPENS = 0.76;

/** How far from 0 to 1 `time` is between two moments. */
const between = (time: number, from: number, to: number) => Math.min(1, Math.max(0, (time - from) / (to - from)));

export interface Life {
  step: Step;
  /** Pollen on its way to the stigma, 0 to 1. */
  arrive: number;
  /** Pollen tube grown down to the ovule, 0 to 1. */
  tube: number;
  fertilised: boolean;
  /** Ovary turning into a fruit and ovules into seeds, 0 to 1. */
  fruit: number;
}

export function life(source: Source, time: number): Life {
  const t = Math.min(1, Math.max(0, time));
  if (source === 'none') return { step: t >= 1 ? 'nothing' : 'ready', arrive: 0, tube: 0, fertilised: false, fruit: 0 };
  const arrive = between(t, 0, LANDS), tube = between(t, GROWS, REACHES), fertilised = t >= JOINS, fruit = between(t, RIPENS, 1);
  const step: Step = t === 0 ? 'ready' : arrive < 1 ? 'travel' : t <= GROWS ? 'pollinated' : !fertilised ? 'tube' : fruit < 0.5 ? 'fertilised' : 'seed';
  return { step, arrive, tube, fertilised, fruit };
}

/**
 * What the pollination is called. Another flower on the same plant has no single name here, because
 * school definitions differ (NOTES.md), so the student is sent to their own textbook.
 */
export function naming(source: Source): string {
  return {
    self: 'Self-pollination',
    'other-plant': 'Cross-pollination',
    'same-plant': 'Different books name this differently: use your textbook’s meaning.',
    none: 'No pollen arrives, so there is no pollination.',
  }[source];
}

const FROM: Record<Exclude<Source, 'none'>, string> = {
  self: 'this flower’s own anthers',
  'same-plant': 'another flower on the same plant',
  'other-plant': 'a flower on another plant of the same kind',
};

export function explain(source: Source, time: number): { head: string; why: string } {
  const { step } = life(source, time);
  if (source === 'none') {
    return step === 'nothing'
      ? { head: 'No seed', why: 'No pollen, so no pollen tube and no fertilisation. The ovules do not become seeds.' }
      : { head: 'Waiting', why: 'No pollen reaches the stigma. Move time to the end.' };
  }
  switch (step) {
    case 'ready': return { head: 'Ready', why: `Move time forward. The pollen will come from ${FROM[source]}.` };
    case 'travel': return { head: 'Pollen on the way', why: `Pollen is moving from ${FROM[source]} to the stigma.` };
    case 'pollinated': return { head: 'Pollination', why: 'Pollen has moved from an anther to the stigma.' };
    case 'tube': return { head: 'Pollen tubes grow', why: 'A tube grows from each pollen grain down the style to an ovule.' };
    case 'fertilised': return { head: 'Fertilisation', why: 'In each ovule a male cell joins the egg cell. This forms a zygote.' };
    default: return { head: 'Seeds and fruit', why: 'Each ovule becomes a seed. The ovary around them becomes the fruit.' };
  }
}

/** Challenges met by what is on screen now: all of them need time to run to the end. */
export function goals(source: Source, time: number): Goal[] {
  if (time < 1) return [];
  return [({ self: 'self', 'other-plant': 'cross', 'same-plant': 'same', none: 'control' } as const)[source]];
}
