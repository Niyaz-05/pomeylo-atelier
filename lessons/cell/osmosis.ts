/**
 * A school-level picture of osmosis: water crosses the membrane towards the side with more dissolved salt.
 * Amounts are relative, made to show the idea; it is not a measurement of a real cell.
 */
export const INSIDE = 0.5;

export type Flow = 'in' | 'out' | 'balanced';
export interface Cells {
  flow: Flow;
  /** How big the animal cell is compared with normal. */
  animal: number;
  burst: boolean;
  /** How much of the room inside its wall the plant cell's contents fill (1 is all of it). */
  plant: number;
  /** How firmly the plant cell's contents press on the wall, 0 to 1. */
  firm: number;
}

export function osmosis(outside: number): Cells {
  const salt = Math.min(1, Math.max(0, outside)), pull = INSIDE - salt;
  const flow: Flow = Math.abs(pull) < 0.04 ? 'balanced' : pull > 0 ? 'in' : 'out';
  return {
    flow,
    animal: 1 + pull * (pull > 0 ? 0.9 : 0.8),
    burst: salt <= 0.06,
    plant: pull >= 0 ? 1 : 1 + pull * 0.9,
    firm: Math.max(0, pull * 2),
  };
}

export const TEXT: Record<Flow, { water: string; animal: string; plant: string }> = {
  in: { water: 'More water enters the cells than leaves them.', animal: 'The animal cell swells.', plant: 'The plant cell becomes firm. Its wall stops it from bursting.' },
  out: { water: 'More water leaves the cells than enters them.', animal: 'The animal cell shrinks.', plant: 'The contents shrink and pull away from the wall (plasmolysis).' },
  balanced: { water: 'Equal amounts of water move in and out.', animal: 'The animal cell stays the same size.', plant: 'The plant cell stays as it is.' },
};
