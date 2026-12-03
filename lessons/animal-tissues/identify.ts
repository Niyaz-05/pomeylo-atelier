/**
 * The identifying practice: a piece of a real slide, first which of the four tissues it is, then for
 * muscle which of the three muscles. Pictures are cut by prepare-images.cjs from the boxes in crops.json.
 */
import crops from './crops.json' with { type: 'json' };
import type { Label } from '../../src/engine/types';
import type { Kind } from './tissues';

export type Muscle = 'striated' | 'smooth' | 'cardiac';
export type Choice = Kind | Muscle;

export const KIND_NAMES: Record<Kind, string> = { covering: 'Covering', joining: 'Connective', muscle: 'Muscle', nerve: 'Nervous' };
export const MUSCLE_NAMES: Record<Muscle, string> = { striated: 'Striated', smooth: 'Smooth', cardiac: 'Cardiac' };

export interface Case {
  id: string;
  kind: Kind;
  muscle?: Muscle;
  /** Offered before answering, for what the picture alone cannot settle. */
  hint: string;
  /** The place on the web picture of the lesson (1920 wide) that gives it away. */
  look: [number, number];
  clue: string;
  /** What it is, said after the answer. */
  name: string;
}

export const CASES: Case[] = [
  { id: 'find-a', kind: 'muscle', muscle: 'smooth', name: 'Smooth muscle', look: [988, 274], hint: 'Look at the shape of one cell, and look for cross-stripes.', clue: 'Separate thin cells with pointed ends, one nucleus where you can see it, and no stripes.' },
  { id: 'find-b', kind: 'joining', name: 'Blood', look: [940, 450], hint: 'Cells float apart from each other, with clear space between.', clue: 'Many separate round red cells. Blood is a liquid connective tissue.' },
  { id: 'find-c', kind: 'covering', name: 'Flat lining cells', look: [470, 640], hint: 'Is there any space between the cells?', clue: 'Cells packed edge to edge in one sheet, seen from above.' },
  { id: 'find-d', kind: 'nerve', name: 'A nerve cell (neuron)', look: [390, 468], hint: 'Follow what grows out of the big cell.', clue: 'One large cell body with long branches.' },
  { id: 'find-e', kind: 'muscle', muscle: 'striated', name: 'Striated muscle', look: [1150, 640], hint: 'Zoom in: look for fine lines running across the long fibres.', clue: 'Long straight fibres side by side, crossed by fine stripes.' },
  { id: 'find-f', kind: 'joining', name: 'Bone', look: [1016, 360], hint: 'Look for rings round a hole.', clue: 'Rings of hard material round a canal, with bone cells as dark spots.' },
  { id: 'find-g', kind: 'covering', name: 'Tall lining cells', look: [640, 600], hint: 'What lies on the open side of this row of cells?', clue: 'A row of tall cells standing side by side along a free surface.' },
  { id: 'find-h', kind: 'muscle', muscle: 'cardiac', name: 'Cardiac muscle', look: [1210, 560], hint: 'This sample was cut from the wall of a heart.', clue: 'Striped fibres from the heart wall. Heart muscle branches, which is hard to see here, so where it came from matters.' },
  { id: 'find-i', kind: 'joining', name: 'Cartilage', look: [600, 420], hint: 'Notice how far apart the cells are, and what fills the gaps.', clue: 'Cells sitting in small spaces, far apart in a smooth firm material.' },
];

/** Each picture's size in pixels, and where its clue falls on it. */
export function picture(item: Case): { image: string; size: [number, number]; clue: Label } {
  const box = crops.identify.find(([id]) => id === item.id);
  if (!box) throw new Error(`no crop for ${item.id}`);
  const [, , left, top, width, height] = box as [string, string, number, number, number, number];
  const k = 900 / width;
  return {
    image: `/img/${item.id}.webp`,
    size: [900, Math.round(height * k)],
    clue: { id: 'clue', name: 'Look here', text: item.clue, at: [Math.round((item.look[0] - left) * k), Math.round((item.look[1] - top) * k)] },
  };
}

export interface Game {
  at: number;
  /** The kind has been found and the muscle is now being asked. */
  asking: 'kind' | 'muscle' | 'done';
  wrong: Choice[];
  /** Pictures named without any wrong tap. */
  score: number;
  slipped: boolean;
}
export const NEW_GAME: Game = { at: 0, asking: 'kind', wrong: [], score: 0, slipped: false };

export function tap(game: Game, choice: Choice): Game {
  const item = CASES[game.at];
  if (!item || game.asking === 'done' || game.wrong.includes(choice)) return game;
  const right = game.asking === 'kind' ? item.kind : item.muscle;
  if (choice !== right) return { ...game, wrong: [...game.wrong, choice], slipped: true };
  if (game.asking === 'kind' && item.muscle) return { ...game, asking: 'muscle', wrong: [] };
  return { ...game, asking: 'done', wrong: [], score: game.score + (game.slipped ? 0 : 1) };
}
export const next = (game: Game): Game => (game.asking === 'done' ? { ...NEW_GAME, at: game.at + 1, score: game.score } : game);
