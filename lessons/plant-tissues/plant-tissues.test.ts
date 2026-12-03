import { describe, expect, it } from 'vitest';
import { COMPARE, MERISTEMS, SLIDES, STEM_PARTS, TUBE_PARTS } from './content';
import { CUT, FRESH, NODES, TIP, WEEKS, ZONE, grow, met, story } from './growth';
import { BUNDLES, GAP, LAYER, cutAway, tissueAt } from './section';
import { START, STEM_TASKS, TUBE_TASKS, answer } from './tasks';

describe('the stem slice', () => {
  const bundle = BUNDLES[4]!;
  it('has the covering outside, support under it and storage tissue in the middle', () => {
    expect(tissueAt(0.98, 100)).toBe('epidermis');
    expect(tissueAt(0.91, 100)).toBe('collenchyma');
    expect(tissueAt(0.05, 100)).toBe('parenchyma');
  });
  it('puts, in each bundle from outside to inside: fibres, phloem, cambium, xylem', () => {
    const along = [LAYER.cap - 0.02, LAYER.phloem - 0.04, (LAYER.cambium + LAYER.xylem) / 2, LAYER.xylem - 0.08].map((r) => tissueAt(r, bundle));
    expect(along).toEqual(['sclerenchyma', 'phloem', 'cambium', 'xylem']);
  });
  it('has storage tissue between two bundles', () => {
    expect(tissueAt(0.62, bundle + 15)).toBe('parenchyma');
  });
  it('shows a bundle lengthwise on both cut faces', () => {
    for (const angle of GAP) expect(tissueAt(0.5, angle)).toBe('xylem');
    expect(cutAway((GAP[0] + GAP[1]) / 2)).toBe(true);
    expect(cutAway(GAP[1] + 40)).toBe(false);
    expect(cutAway(-100)).toBe(false);
  });
  it('contains every tissue that is named', () => {
    const found = new Set(Array.from({ length: 200 }, (_, i) => tissueAt(i / 199, bundle)));
    expect([...found].sort()).toEqual(STEM_PARTS.map((p) => p.id).sort());
  });
});

describe('growth', () => {
  const all = { ...FRESH, weeks: WEEKS };
  const only = (key: 'apical' | 'lateral' | 'intercalary') => ({ ...all, apical: false, lateral: false, intercalary: false, [key]: true });
  it('starts unchanged', () => {
    expect(grow(FRESH)).toMatchObject({ height: TIP, taller: 0, thicker: 0 });
    expect(met(FRESH)).toEqual([]);
    expect(story(FRESH)).toContain('slider');
  });
  it('lengthens only at the tip with the tip meristem: points below do not move', () => {
    const g = grow(only('apical'));
    expect(g.taller).toBeGreaterThan(0); expect(g.thicker).toBe(0); expect(g.move(TIP)).toBe(TIP);
  });
  it('thickens without lengthening with the side meristem', () => {
    const g = grow(only('lateral'));
    expect(g.taller).toBe(0); expect(g.thicker).toBeGreaterThan(0);
  });
  it('stretches only just above each node with the node meristem', () => {
    const g = grow(only('intercalary'));
    expect(g.thicker).toBe(0); expect(g.move(NODES[0])).toBe(NODES[0]);
    expect(g.move(NODES[0] + ZONE) - g.move(NODES[0])).toBeGreaterThan(ZONE * 2);
    expect(g.move(NODES[1]) - g.move(NODES[0] + ZONE)).toBeCloseTo(NODES[1] - NODES[0] - ZONE);
  });
  it('stops growth at a cut tip but not at the nodes', () => {
    expect(grow({ ...only('apical'), cut: true }).taller).toBe(0);
    expect(grow({ ...only('intercalary'), cut: true }).taller).toBeGreaterThan(0);
    expect(CUT).toBeGreaterThan(NODES[1] + ZONE);
    expect(story({ ...only('apical'), cut: true })).toContain('no longer');
  });
  it('can meet each challenge', () => {
    expect(met(only('lateral'))).toContain('thick');
    expect(met({ ...all, cut: true })).toEqual(['cut']);
    expect(met(all)).toEqual([]);
  });
});

describe('challenges', () => {
  it('moves on only for the right part', () => {
    expect(answer(STEM_TASKS, START, 'phloem')).toEqual({ at: 0, wrong: 'phloem' });
    expect(answer(STEM_TASKS, START, 'xylem')).toEqual({ at: 1, wrong: null });
    expect(answer(STEM_TASKS, START, null)).toBe(START);
    const end = { at: STEM_TASKS.length, wrong: null };
    expect(answer(STEM_TASKS, end, 'xylem')).toBe(end);
  });
  it('asks only for parts that are on the model', () => {
    for (const t of STEM_TASKS) expect(STEM_PARTS.map((p) => p.id)).toContain(t.answer);
    for (const t of TUBE_TASKS) expect(TUBE_PARTS.map((p) => p.id)).toContain(t.answer);
  });
});

describe('the words', () => {
  it('covers the words a student must learn', () => {
    const text = JSON.stringify([STEM_PARTS, TUBE_PARTS, MERISTEMS, SLIDES, COMPARE]).toLowerCase();
    for (const word of ['tissue', 'meristem', 'apical', 'lateral', 'intercalary', 'permanent', 'parenchyma', 'collenchyma', 'sclerenchyma', 'epidermis', 'xylem', 'phloem', 'tracheid', 'vessel', 'sieve tube', 'companion cell']) expect(text, word).toContain(word);
  });
});
