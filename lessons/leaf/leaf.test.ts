import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leafState, stomataOpening } from './photosynthesis';
import { flowStrength } from './flow';
import { along } from '../../src/engine/clock';
import { COMPARE, CREDITS, LAYERS, LEAF_SIDES, PAGES, PATHS, QUIZ, SLIDES, STOMA, WORK_SIZE } from './content';

const full = { light: 1, co2: 1, water: 1 };

describe('photosynthesis model', () => {
  it('runs at full rate when everything is plentiful', () => {
    const s = leafState(full);
    expect(s.rate).toBeGreaterThan(0.95);
    expect(s.limiting).toBe('none');
    expect(s.netOxygen).toBeGreaterThan(0);
  });
  it('stops at night: only respiration, oxygen comes in, stomata shut', () => {
    const s = leafState({ ...full, light: 0 });
    expect(s.rate).toBe(0);
    expect(s.stomata).toBe(0);
    expect(s.netOxygen).toBeLessThan(0);
  });
  it('names the factor in short supply', () => {
    expect(leafState({ ...full, light: 0.15 }).limiting).toBe('light');
    expect(leafState({ ...full, co2: 0.1 }).limiting).toBe('co2');
    expect(leafState({ ...full, water: 0.15 }).limiting).toBe('water');
  });
  it('closes stomata when water runs short', () => {
    expect(stomataOpening(1, 0.1)).toBe(0);
    expect(stomataOpening(1, 1)).toBe(1);
  });
  it('never gets slower when one factor increases', () => {
    for (const key of ['light', 'co2', 'water'] as const) {
      let last = -1;
      for (let v = 0; v <= 1.0001; v += 0.05) {
        const rate = leafState({ light: 0.6, co2: 0.6, water: 0.6, [key]: v }).rate;
        expect(rate).toBeGreaterThanOrEqual(last - 1e-9);
        last = rate;
      }
    }
  });
  it('makes no sugar and shows no light at night', () => {
    const input = { ...full, light: 0 };
    const f = flowStrength(input, leafState(input));
    expect(f.sugar).toBe(0);
    expect(f.light).toBe(0);
  });
});

describe('layers of the model', () => {
  it('runs from the cuticle to the stoma, with real photos that exist', () => {
    expect(LAYERS.map((l) => l.id)).toEqual(['cuticle', 'upper', 'palisade', 'spongy', 'xylem', 'phloem', 'lower', 'stoma']);
    for (const { real } of LAYERS) if (real) {
      expect(fs.existsSync(`lessons/leaf/public${real.image}`)).toBe(true);
      expect(real.at[0]).toBeLessThan(real.size[0]); expect(real.at[1]).toBeLessThan(real.size[1]);
    }
  });
});

describe('challenge', () => {
  it('lets each slider on its own stop food-making', () => {
    for (const key of ['light', 'co2', 'water'] as const) expect(leafState({ ...full, [key]: 0 }).rate).toBe(0);
  });
});

describe('paths', () => {
  it('walks a path from start to end', () => {
    const path = [[0, 0], [10, 0], [10, 10]];
    expect(along(path, 0)).toEqual([0, 0]);
    expect(along(path, 0.5)).toEqual([10, 0]);
    expect(along(path, 1.25)).toEqual([5, 0]);
  });
  it('sends the gases through the stoma and stays inside the picture', () => {
    for (const p of [...PATHS.co2, ...PATHS.o2]) expect(p).toContainEqual(STOMA);
    for (const [x, y] of Object.values(PATHS).flat(2) as number[][]) {
      expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(WORK_SIZE[0]);
      expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(WORK_SIZE[1]);
    }
  });
});

describe('pictures and words', () => {
  const inside = (at: [number, number], size: [number, number]) => {
    expect(at[0]).toBeGreaterThan(0); expect(at[0]).toBeLessThan(size[0]);
    expect(at[1]).toBeGreaterThan(0); expect(at[1]).toBeLessThan(size[1]);
  };
  it('keeps every label on its picture', () => {
    Object.values(LEAF_SIDES).forEach((side) => side.labels.forEach((l) => inside(l.at, side.size)));
    expect(LEAF_SIDES.under.labels.map((l) => l.id)).toEqual(LEAF_SIDES.top.labels.map((l) => l.id));
    SLIDES.forEach((s) => s.labels.forEach((l) => inside(l.at, s.size)));
    COMPARE.flatMap((c) => [c.left, c.right]).forEach((side) => side.marks?.forEach((m) => {
      inside(m.at, side.size);
      expect(m.at[1]).toBeGreaterThan(side.crop![0]); expect(m.at[1]).toBeLessThan(side.crop![1]);
    }));
    QUIZ.forEach((q) => q.mark && inside(q.mark, q.size));
  });
  it('has every picture file, with a credit for each source', () => {
    const images = new Set([...SLIDES.map((s) => s.image), ...QUIZ.map((q) => q.image), ...COMPARE.flatMap((c) => [c.left.image, c.right.image])]);
    for (const image of images) expect(fs.existsSync(`lessons/leaf/public${image}`), image).toBe(true);
    expect(CREDITS).toHaveLength(12);
    CREDITS.forEach((c) => expect(c.url.startsWith('https://')).toBe(true));
  });
  it('has eight questions with four choices, answers in every position and a page to revise', () => {
    expect(QUIZ).toHaveLength(8);
    QUIZ.forEach((q) => {
      expect(new Set(q.options).size).toBe(4); expect(q.options[q.answer]).toBeTruthy(); expect(q.why.length).toBeGreaterThan(10);
      expect(PAGES.some((p) => p.id === q.page)).toBe(true);
    });
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBe(4);
    expect(QUIZ.filter((q) => q.page === 'food').length).toBeGreaterThanOrEqual(4);
  });
});
