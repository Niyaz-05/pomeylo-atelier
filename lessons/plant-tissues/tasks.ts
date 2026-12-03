/** The "find it on the model" challenges: one clue at a time, answered by choosing a part. */
import type { StemId, TubeId } from './content';

export interface Task<Id extends string> { clue: string; answer: Id }

export const STEM_TASKS: Task<StemId>[] = [
  { clue: 'carries water and minerals', answer: 'xylem' },
  { clue: 'gives bendable support', answer: 'collenchyma' },
  { clue: 'carries food', answer: 'phloem' },
  { clue: 'covers and protects the outside', answer: 'epidermis' },
  { clue: 'gives hard strength with lignin', answer: 'sclerenchyma' },
  { clue: 'stores food and fills the middle', answer: 'parenchyma' },
];

export const TUBE_TASKS: Task<TubeId>[] = [
  { clue: 'is a wide water pipe', answer: 'vessel' },
  { clue: 'carries food through end walls with holes', answer: 'sieve' },
  { clue: 'is the only living part of xylem', answer: 'xparen' },
  { clue: 'is the narrow helper beside the sieve tube', answer: 'companion' },
  { clue: 'is a narrow water tube with pointed ends', answer: 'tracheid' },
];

export interface Progress { /** The clue being answered; equal to the number of tasks when all are done. */ at: number; /** The last wrong choice for this clue. */ wrong: string | null }
export const START: Progress = { at: 0, wrong: null };

/** What a choice does to the challenge. Choosing nothing, or choosing after the end, changes nothing. */
export function answer<Id extends string>(tasks: Task<Id>[], progress: Progress, chosen: string | null): Progress {
  const task = tasks[progress.at];
  if (!task || !chosen) return progress;
  return chosen === task.answer ? { at: progress.at + 1, wrong: null } : { at: progress.at, wrong: chosen };
}
