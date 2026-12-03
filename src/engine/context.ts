import { createContext, useContext } from 'react';
import type { Lesson } from './types';

export interface Shared {
  lesson: Lesson;
  /** The quiz is kept here so the score is still there after going back to revise a page. */
  quiz: { at: number; setAt: (at: number) => void; answers: number[]; setAnswers: (answers: number[]) => void };
}

export const LessonContext = createContext<Shared | null>(null);

export function useLesson(): Shared {
  const shared = useContext(LessonContext);
  if (!shared) throw new Error('outside a lesson');
  return shared;
}
