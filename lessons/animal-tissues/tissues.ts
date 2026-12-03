/**
 * The four tissue kinds, what the body view shows for each of them, and the "which tissue?" challenge.
 * No drawing here, so that all of it can be tested.
 */
export type Kind = 'covering' | 'joining' | 'muscle' | 'nerve';
export const KINDS: Kind[] = ['covering', 'joining', 'muscle', 'nerve'];

/** The parts of the body model (public/models/body.glb), except the skin. */
export const ORGANS = ['bones', 'cartilage', 'tendons', 'muscles', 'heart', 'vessels', 'veins', 'stomach', 'intestines', 'brain'] as const;
export type Organ = (typeof ORGANS)[number];

export interface Shown {
  /** How the skin is drawn: clear glass, half see-through, or solid. */
  skin: 'glass' | 'soft' | 'solid';
  /** 0 is not drawn, 1 is solid. */
  organs: Record<Organ, number>;
  /** Muscles cut away so that what is behind them shows: from one half of the body, or in a window in the front of the trunk. */
  cut: 'none' | 'half' | 'window';
}

const show = (skin: Shown['skin'], some: Partial<Record<Organ, number>>, cut: Shown['cut'] = 'none'): Shown =>
  ({ skin, cut, organs: Object.fromEntries(ORGANS.map((o) => [o, some[o] ?? 0])) as Record<Organ, number> });

const OVERVIEW: Record<Kind, Shown> = {
  covering: show('soft', { stomach: 1, intestines: 1 }),
  joining: show('glass', { bones: 1, cartilage: 1, tendons: 1, vessels: 0.85, veins: 0.85, heart: 0.12 }),
  muscle: show('glass', { muscles: 1, heart: 1, stomach: 1, intestines: 1 }, 'window'),
  nerve: show('glass', { brain: 1, bones: 0.14 }),
};
const PLACE: Record<string, Shown> = {
  skin: show('solid', {}),
  lining: show('glass', { stomach: 1, intestines: 1, bones: 0.1 }),
  bone: show('glass', { bones: 1 }),
  cartilage: show('glass', { cartilage: 1, bones: 0.16 }),
  tendon: show('glass', { tendons: 1, muscles: 1, bones: 1 }),
  blood: show('glass', { vessels: 1, veins: 1, heart: 0.3 }),
  skeletal: show('glass', { muscles: 1 }),
  cardiac: show('glass', { heart: 1, vessels: 0.07, veins: 0.05, bones: 0.12 }),
  smooth: show('glass', { stomach: 1, intestines: 1, bones: 0.1 }),
  brain: show('glass', { brain: 1, bones: 0.08 }),
};

/** What the body looks like: everything at first, then one tissue, then one place of it. */
export function view(kind: Kind | null, place: string | null): Shown {
  if (place) {
    const found = PLACE[place];
    if (!found) throw new Error(`no place called ${place}`);
    return found;
  }
  return kind ? OVERVIEW[kind] : show('glass', { bones: 1, cartilage: 1, tendons: 1, muscles: 1, heart: 1, vessels: 1, veins: 1, stomach: 1, intestines: 1, brain: 1 }, 'half');
}

export interface Job { id: string; task: string; answer: Kind; why: string }
export const JOBS: Job[] = [
  { id: 'message', task: 'It carries a message as an electrical signal.', answer: 'nerve', why: 'Nerve cells (neurons) carry messages.' },
  { id: 'arm', task: 'It shortens, and so your arm moves.', answer: 'muscle', why: 'Muscle cells shorten when a nerve signal arrives.' },
  { id: 'oxygen', task: 'A liquid with cells in it, which carries oxygen round the body.', answer: 'joining', why: 'Blood is a liquid connective tissue.' },
  { id: 'sheet', task: 'It forms a sheet that lines a surface.', answer: 'covering', why: 'Covering (epithelial) tissue lines surfaces and spaces.' },
  { id: 'food', task: 'It squeezes food down your food pipe.', answer: 'muscle', why: 'Smooth muscle of the food pipe squeezes in waves.' },
  { id: 'frame', task: 'It makes the hard frame that holds your body up.', answer: 'joining', why: 'Bone is a connective tissue.' },
];

export interface Round { at: number; wrong: Kind[]; solved: boolean; first: number }
export const START: Round = { at: 0, wrong: [], solved: false, first: 0 };

/** One tap in the challenge. A job counts towards the score only if the first answer was right. */
export function answer(round: Round, kind: Kind): Round {
  const job = JOBS[round.at];
  if (!job || round.solved || round.wrong.includes(kind)) return round;
  if (kind !== job.answer) return { ...round, wrong: [...round.wrong, kind] };
  return { ...round, solved: true, first: round.first + (round.wrong.length ? 0 : 1) };
}
export const nextJob = (round: Round): Round => (round.solved ? { at: round.at + 1, wrong: [], solved: false, first: round.first } : round);
