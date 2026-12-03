/** The "find it on the model" challenge: one clue at a time, answered by choosing a part. */
import type { RootId } from './root';

export interface Task { clue: string; answer: RootId }

export const TASKS: Task[] = [
  { clue: 'reaches between soil grains to take in water', answer: 'hair' },
  { clue: 'carries water and minerals up', answer: 'xylem' },
  { clue: 'brings food to the root', answer: 'phloem' },
  { clue: 'has cells that keep dividing', answer: 'meristem' },
  { clue: 'protects the very tip', answer: 'cap' },
  { clue: 'is the outer layer that grows the hairs', answer: 'epidermis' },
];

export interface Progress { /** The clue being answered; equal to the number of tasks when all are done. */ at: number; /** The last wrong choice for this clue. */ wrong: string | null }
export const START: Progress = { at: 0, wrong: null };

/** What a choice does to the challenge. Choosing nothing, or choosing after the end, changes nothing. */
export function answer(progress: Progress, chosen: string | null): Progress {
  const task = TASKS[progress.at];
  if (!task || !chosen) return progress;
  return chosen === task.answer ? { at: progress.at + 1, wrong: null } : { at: progress.at, wrong: chosen };
}
