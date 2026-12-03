/**
 * A school-level picture of water moving up from the roots. Two things move it: the pull made when leaves
 * lose water (by day this does most of the work) and root pressure, made when root cells actively take in
 * minerals and water follows (it matters more at night). Amounts are relative, made to show the idea.
 */
export interface Settings {
  /** Water in the soil, 0 (dry) to 1 (wet). */
  soil: number;
  day: boolean;
  /** Whether root cells are actively taking in minerals. */
  minerals: boolean;
}
export interface Flow {
  /** Pull from the leaves, push from the roots and both together, each 0 to 1. */
  pull: number;
  push: number;
  total: number;
  main: 'pull' | 'push' | 'none';
}
export const START: Settings = { soil: 0.4, day: true, minerals: true };

export function flow({ soil, day, minerals }: Settings): Flow {
  const there = Math.min(1, Math.max(0, (soil - 0.05) / 0.55));
  const pull = there * (day ? 0.78 : 0.07), push = there * (minerals ? 0.22 : 0), total = pull + push;
  return { pull, push, total, main: total < 0.01 ? 'none' : pull >= push ? 'pull' : 'push' };
}

export const soilWord = (soil: number) => (soil <= 0.05 ? 'Dry' : soil < 0.35 ? 'Little' : soil < 0.6 ? 'Damp' : 'Wet');
export const rateWord = (total: number) => (total < 0.01 ? 'None' : total < 0.12 ? 'Very slow' : total < 0.4 ? 'Slow' : total < 0.8 ? 'Medium' : 'Fast');

export function story(s: Settings): string {
  const f = flow(s);
  if (f.main === 'none') return 'There is no water for the root hairs to take in, so none goes up.';
  if (f.main === 'push') return 'Minerals are taken in, water follows and is pushed up (root pressure).';
  if (!s.day) return 'At night the leaves pull very little, and without mineral uptake there is no root pressure.';
  return s.minerals ? 'Leaves lose water and pull more up (transpiration pull). Root pressure adds a little.'
    : 'Leaves lose water and pull more up (transpiration pull). There is no root pressure now.';
}

export const CHALLENGES: { id: string; name: string; task: string; met: (s: Settings) => boolean }[] = [
  { id: 'fast', name: 'Fastest', task: 'Make water rise as fast as you can.', met: (s) => flow(s).total >= 0.99 },
  { id: 'push', name: 'Roots push', task: 'Make root pressure the main force.', met: (s) => flow(s).main === 'push' },
  { id: 'stop', name: 'Stopped', task: 'Stop the water completely.', met: (s) => flow(s).main === 'none' },
];
export const met = (s: Settings) => CHALLENGES.filter((c) => c.met(s)).map((c) => c.id);
