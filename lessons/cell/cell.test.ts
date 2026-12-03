import { describe, expect, it } from 'vitest';
import { INSIDE, osmosis } from './osmosis';
import { ANIMAL, PLANT } from './content';

describe('osmosis', () => {
  it('is balanced when the salt is the same on both sides', () => {
    expect(osmosis(INSIDE)).toMatchObject({ flow: 'balanced', animal: 1, plant: 1 });
  });
  it('moves water in when there is less salt outside: animal swells, plant stays inside its wall', () => {
    const s = osmosis(0.15);
    expect(s.flow).toBe('in'); expect(s.animal).toBeGreaterThan(1.2); expect(s.plant).toBe(1); expect(s.firm).toBeGreaterThan(0.5);
  });
  it('moves water out when there is more salt outside: both shrink', () => {
    const s = osmosis(0.9);
    expect(s.flow).toBe('out'); expect(s.animal).toBeLessThan(0.75); expect(s.plant).toBeLessThan(0.75);
  });
  it('can burst only the animal cell, in nearly pure water', () => {
    expect(osmosis(0).burst).toBe(true); expect(osmosis(0.2).burst).toBe(false); expect(osmosis(0).plant).toBe(1);
  });
});

describe('the two cells', () => {
  it('gives only the plant cell a wall and chloroplasts', () => {
    const ids = (cell: typeof PLANT) => cell.map((p) => p.id);
    expect(ids(PLANT)).toContain('wall'); expect(ids(PLANT)).toContain('chloroplast');
    expect(ids(ANIMAL)).not.toContain('wall'); expect(ids(ANIMAL)).not.toContain('chloroplast');
  });
});
