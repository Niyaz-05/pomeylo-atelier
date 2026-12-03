import { describe, expect, it } from 'vitest';
import { content, JOBS, MICROBES, SLIDES } from './content';
import { explain, ferment, goals, LOT } from './fermentation';

describe('fermentation', () => {
  it('starts with no rise, whatever is mixed in', () => {
    for (const w of ['cold', 'warm', 'hot'] as const) expect(ferment(true, w, 0)).toEqual({ gas: 0, rise: 'none' });
  });
  it('rises a lot only with yeast, warmth and a wait', () => {
    expect(ferment(true, 'warm', 1)).toMatchObject({ rise: 'lot' });
    expect(ferment(true, 'warm', 1).gas).toBeCloseTo(1);
    expect(ferment(true, 'warm', 0.1).gas).toBeLessThan(LOT);
    expect(ferment(true, 'cold', 1).rise).toBe('little');
  });
  it('never rises without yeast or after very hot water', () => {
    for (const t of [0.3, 1]) { expect(ferment(false, 'warm', t).gas).toBe(0); expect(ferment(true, 'hot', t).gas).toBe(0); }
  });
  it('only ever grows as time passes, and stays between 0 and 1', () => {
    let before = 0;
    for (let t = 0; t <= 1; t += 0.05) { const { gas } = ferment(true, 'warm', t); expect(gas).toBeGreaterThanOrEqual(before); expect(gas).toBeLessThanOrEqual(1.000001); before = gas; }
    expect(ferment(true, 'warm', 7).gas).toBeCloseTo(1);
  });
  it('says why', () => {
    expect(explain(true, 'warm', 0).head).toBe('Just mixed');
    expect(explain(false, 'warm', 1).why).toContain('Without yeast');
    expect(explain(true, 'hot', 1).why).toContain('killed');
    expect(explain(true, 'warm', 1).why).toContain('carbon dioxide');
    expect(explain(true, 'cold', 1).why).toContain('slowly');
  });
  it('counts a challenge only after the long wait', () => {
    expect(goals(true, 'warm', 0.5)).toEqual([]);
    expect(goals(true, 'warm', 1)).toEqual(['rise']);
    expect(goals(false, 'warm', 1)).toEqual(['control']);
    expect(goals(false, 'cold', 1)).toEqual([]);
    expect(goals(true, 'hot', 1)).toEqual(['hot']);
  });
});

describe('the microbes', () => {
  it('shows the four groups and a virus, each with a real photo', () => {
    expect(MICROBES.map((m) => m.id)).toEqual(['bacteria', 'yeast', 'mould', 'protozoa', 'algae', 'virus']);
    MICROBES.forEach((m) => {
      const r = m.real!;
      expect(r.at[0]).toBeLessThan(r.size[0]); expect(r.at[1]).toBeLessThan(r.size[1]); expect(r.span).toBeGreaterThan(0);
    });
    expect(MICROBES.find((m) => m.id === 'virus')!.text).toContain('acellular');
  });
  it('draws a scale bar only where the length was recorded with the photo', () => {
    expect(SLIDES.filter((s) => s.scale).map((s) => s.id)).toEqual(['paramecium', 'spirogyra', 'virus']);
  });
  it('keeps every label on a photo of work inside the picture', () => {
    for (const job of JOBS) for (const l of job.labels) {
      const slide = content.quiz.find((q) => q.image === `/img/${job.id}.webp`) ?? SLIDES.find((s) => s.id === job.id)!;
      expect(l.at[0]).toBeLessThanOrEqual(slide.size[0]); expect(l.at[1]).toBeLessThanOrEqual(slide.size[1]);
    }
  });
  it('credits every picture it shows', () => {
    const used = [...SLIDES.map((s) => s.id), ...JOBS.map((j) => j.id)];
    for (const id of used) expect(content.credits.map((c) => c.id)).toContain(id);
  });
});
