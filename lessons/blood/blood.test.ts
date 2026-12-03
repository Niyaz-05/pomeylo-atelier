import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clotAt, LAYER_QUESTIONS, layers, leakWords, reach, SHARE, STEPS, type Goal } from './blood';
import { CREDITS, PAGES, QUIZ, SLIDES, VESSEL_PARTS } from './content';

describe('separating', () => {
  it('always fills the tube, from mixed to three layers', () => {
    for (const s of [0, 0.3, 0.7, 1]) {
      const l = layers(s);
      expect(l.plasma + l.middle + l.red + l.mixed).toBeCloseTo(1);
      expect(l.mixed).toBeGreaterThanOrEqual(-1e-9);
    }
    expect(layers(0).mixed).toBe(1);
    expect(layers(1).mixed).toBeCloseTo(0);
    expect(SHARE.plasma).toBeGreaterThan(SHARE.red);
    expect(SHARE.middle).toBeLessThan(0.02);
  });
  it('puts each job in its layer', () => {
    expect(LAYER_QUESTIONS.map((q) => q.answer)).toEqual(['red', 'plasma', 'middle']);
  });
});

describe('the leak', () => {
  it('starts open and is stopped at the end with the usual platelets', () => {
    expect(clotAt(0, 'normal').leak).toBe(1);
    expect(clotAt(1, 'normal').leak).toBe(0);
    for (let t = 0.1; t <= 1; t += 0.1) expect(clotAt(t, 'normal').leak).toBeLessThanOrEqual(clotAt(t - 0.1, 'normal').leak);
  });
  it('keeps leaking longer with very few platelets', () => {
    for (const t of [0.4, 0.7, 1]) expect(clotAt(t, 'few').leak).toBeGreaterThan(clotAt(t, 'normal').leak);
    expect(clotAt(1, 'few').leak).toBeGreaterThan(0.3);
    expect(leakWords(clotAt(1, 'few').leak)).not.toBe('stopped');
  });
  it('goes through the steps in order and counts the challenges', () => {
    expect(STEPS.map((s) => clotAt(s.at, 'normal').step)).toEqual([0, 1, 2, 3]);
    let done: Goal[] = reach([], 0.5, 'normal');
    expect(done).toEqual([]);
    done = reach(reach(done, 1, 'normal'), 1, 'few');
    expect(done).toEqual(['stopped', 'few']);
  });
});

describe('the words', () => {
  it('has five pages ending in a quiz of eight, answers in at least three places', () => {
    expect(PAGES.map((p) => p.id)).toEqual(['vessel', 'separate', 'clot', 'microscope', 'quiz']);
    expect(QUIZ).toHaveLength(8);
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
    for (const q of QUIZ) expect(new Set(q.options).size).toBe(4);
  });
  it('credits every photograph, and each file is there', () => {
    const used = [...SLIDES.map((s) => s.image), ...QUIZ.map((q) => q.image), ...VESSEL_PARTS.map((p) => p.real!.image)];
    for (const image of used) {
      expect(CREDITS.map((c) => c.id)).toContain(image.replace(/^\/img\/|\.webp$/g, ''));
      expect(fs.existsSync(`lessons/blood/public${image}`), image).toBe(true);
    }
  });
  it('keeps every label on its picture', () => {
    for (const s of SLIDES) for (const l of s.labels) expect(l.at[0] < s.size[0] && l.at[1] < s.size[1], l.id).toBe(true);
  });
});
