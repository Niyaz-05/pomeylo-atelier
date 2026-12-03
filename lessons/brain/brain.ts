/**
 * The science of this lesson, in a form that can be tested: which structure of the lab's brain model belongs to
 * which region, and which part does which job. Jobs follow docs/SYLLABUS.md (Brain) and nothing more.
 */
export type Region = 'fore' | 'hunger' | 'mid' | 'pons' | 'cerebellum' | 'medulla';
export type Part = Region | 'hind' | 'skull' | 'backbone' | 'cord' | 'brain' | 'brain-nerves' | 'cord-nerves';

/** The region a node of brain.glb belongs to; null for the blood vessels, which this lesson does not show. */
export function regionOf(node: string): Region | null {
  const n = node.replace(/^(left|right)-/, '');
  if (/artery|arteries/.test(n)) return null;
  if (/^(midbrain|tectum|cerebral-peduncle|substantia-nigra|cerebral-aqueduct)$/.test(n)) return 'mid';
  if (n === 'pons') return 'pons';
  if (/^(medulla-oblongata|central-canal)$/.test(n)) return 'medulla';
  if (/cerebell|^vermis$|^fourth-ventricle$/.test(n)) return 'cerebellum';
  if (n === 'hypothalamus') return 'hunger';
  return 'fore';
}

/** The regions of the brain that make up a part. The "fore-brain" holds the hunger part unless that is shown by itself. */
export function regionsOf(part: Part, apart: boolean): Region[] {
  if (part === 'fore') return apart ? ['fore'] : ['fore', 'hunger'];
  if (part === 'hind') return ['pons', 'cerebellum', 'medulla'];
  if (part === 'brain') return ['fore', 'hunger', 'mid', 'pons', 'cerebellum', 'medulla'];
  return part === 'hunger' || part === 'mid' || part === 'pons' || part === 'cerebellum' || part === 'medulla' ? [part] : [];
}

/** The choices offered for every job. The mid-brain is a real choice, though the book gives it no single job. */
export const CHOICES = ['fore', 'hunger', 'mid', 'cerebellum', 'medulla'] as const;
export type Choice = (typeof CHOICES)[number];
export const isChoice = (id: string): id is Choice => (CHOICES as readonly string[]).includes(id);

export interface Job { id: string; scene: string; answer: Exclude<Choice, 'mid'>; why: string }
export const JOBS: Job[] = [
  { id: 'sum', scene: 'You think hard about a maths sum.', answer: 'fore', why: 'Thinking is done by the fore-brain.' },
  { id: 'balance', scene: 'You keep your balance on a bicycle.', answer: 'cerebellum', why: 'The cerebellum looks after balance and posture. (You decide to ride with your fore-brain.)' },
  { id: 'saliva', scene: 'Your mouth waters.', answer: 'medulla', why: 'The medulla controls salivation. You do not decide to do it: it is involuntary.' },
  { id: 'full', scene: 'You feel full after lunch.', answer: 'hunger', why: 'A separate part of the fore-brain senses hunger and fullness.' },
  { id: 'kick', scene: 'You decide to kick a ball.', answer: 'fore', why: 'The fore-brain sends the orders for voluntary movement: movement you choose.' },
  { id: 'pressure', scene: 'Your blood pressure is controlled while you sleep.', answer: 'medulla', why: 'The medulla controls blood pressure. It is involuntary.' },
  { id: 'bell', scene: 'You hear the school bell.', answer: 'fore', why: 'The fore-brain has an area for hearing.' },
  { id: 'needle', scene: 'You make a very exact, careful movement.', answer: 'cerebellum', why: 'The cerebellum makes movements precise.' },
  { id: 'sick', scene: 'You are sick (you vomit) after bad food.', answer: 'medulla', why: 'The medulla controls vomiting. It is involuntary.' },
  { id: 'kite', scene: 'You see and smell flowers in a garden.', answer: 'fore', why: 'The fore-brain has areas for sight and smell.' },
];

export interface Game { at: number; wrong: Choice[]; solved: boolean; first: number }
export const START: Game = { at: 0, wrong: [], solved: false, first: 0 };

/** One tap on a part. A right answer on the first try counts towards the score. */
export function pick(game: Game, choice: Choice): Game {
  const job = JOBS[game.at];
  if (!job || game.solved || game.wrong.includes(choice)) return game;
  if (choice !== job.answer) return { ...game, wrong: [...game.wrong, choice] };
  return { ...game, solved: true, first: game.first + (game.wrong.length ? 0 : 1) };
}
export const next = (game: Game): Game => (game.solved ? { at: game.at + 1, wrong: [], solved: false, first: game.first } : game);

/** A nudge after a wrong tap: it says what that part does, so the next try is better. */
export const HINT: Record<Choice, string> = {
  fore: 'The fore-brain thinks, senses and orders the movements you choose.',
  hunger: 'That part senses hunger and fullness.',
  mid: 'The mid-brain helps with involuntary actions, but is not the part for this one.',
  cerebellum: 'The cerebellum is for precise movement, posture and balance.',
  medulla: 'The medulla controls blood pressure, salivation and vomiting.',
};
