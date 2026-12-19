import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { content, MODELS, SLIDES } from './content';
import { explain, goal, journey, MEET } from './journey';
import route from './route.json';

/** What students can read: the differences' book source is for teachers only and is never shown. */
const shown = (c: typeof content) => ({ ...c, differences: c.differences?.map(({ source: _, ...d }) => d) });

const here = import.meta.dirname;
const nodes = (file: string): string[] => {
  const b = readFileSync(resolve(here, 'public/models', file));
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()).nodes.map((n: { name: string }) => n.name);
};
const run = (fertilised: boolean) => {
  const steps: string[] = [];
  for (let i = 0; i <= 100; i++) { const { step } = journey(fertilised, i / 100); if (steps.at(-1) !== step) steps.push(step); }
  return steps;
};

describe('the egg’s journey', () => {
  it('goes in the book’s order', () => {
    expect(run(true)).toEqual(['released', 'tube', 'fertilised', 'moving', 'implanted', 'growing']);
    expect(run(false)).toEqual(['released', 'tube', 'unfertilised', 'moving', 'shed']);
  });
  it('sheds the lining only without fertilisation', () => {
    for (let t = 0; t <= 1; t += 0.01) expect(journey(true, t).shed).toBe(0);
    expect(journey(false, 0.5).shed).toBe(0);
    expect(journey(false, 1).shed).toBe(1);
    expect(explain(false, 1).head).toBe('Menstruation');
    expect(explain(true, 0.4).why).toContain('fallopian tube');
  });
  it('moves the egg to the meeting place first, then to the uterus', () => {
    expect(journey(true, MEET).toMeet).toBe(1);
    expect(journey(true, MEET).toUterus).toBe(0);
    expect(journey(true, 1).toUterus).toBe(1);
    for (const path of [route.egg, route.embryo]) expect(path.length).toBeGreaterThan(5);
  });
  it('counts each challenge at its own moment', () => {
    expect(goal(true, 0.4)).toBe('meet');
    expect(goal(true, 1)).toBe('settle');
    expect(goal(false, 0.8)).toBeNull();
    expect(goal(false, 1)).toBe('shed');
    expect(goal(false, 0.4)).toBeNull();
  });
});

describe('the reproductive lesson', () => {
  it('ships internal organs only: no outer genital part, breast or skin in either model', () => {
    const all = [...nodes('female.glb'), ...nodes('male.glb')];
    expect(all.length).toBeGreaterThan(20);
    for (const name of all) expect(name).not.toMatch(/penis|glans|scrot|labi|clitor|vulv|vestibul(ar)?-|spongios|cavernos|spongy|skin|breast|mamma|nipple|areola/i);
  });
  it('finds every named part in its model', () => {
    for (const model of Object.values(MODELS)) {
      const have = nodes(model.url.split('/').pop()!);
      for (const part of model.parts) for (const n of part.nodes) expect(have, n).toContain(n);
    }
  });
  it('has 4 to 6 pages with the quiz last', () => {
    expect(content.pages.length).toBeGreaterThanOrEqual(4);
    expect(content.pages.length).toBeLessThanOrEqual(6);
    expect(content.pages.at(-1)!.id).toBe('quiz');
  });
  it('asks eight questions with spread-out answers that point back to real pages', () => {
    expect(content.quiz).toHaveLength(8);
    expect(new Set(content.quiz.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
    for (const q of content.quiz) {
      expect(q.options).toHaveLength(4);
      expect(content.pages.map((p) => p.id)).toContain(q.page);
    }
  });
  it('has, and credits, every picture, at the size it says, with points inside it', async () => {
    const { default: sharp } = await import('sharp');
    const used = [
      ...SLIDES.flatMap((s) => s.labels.map((l) => ({ ...s, at: l.at }))),
      ...content.quiz.map((q) => ({ ...q, at: q.mark ?? [0, 0] })),
      ...Object.values(MODELS).flatMap((m) => m.parts.flatMap((p) => (p.real ? [p.real] : []))),
    ];
    for (const { image, size, at } of used) {
      const file = resolve(here, 'public', image.slice(1));
      expect(existsSync(file), image).toBe(true);
      const m = await sharp(file).metadata();
      expect([m.width, m.height], image).toEqual(size);
      expect(content.credits.map((c) => `/img/${c.id}.webp`)).toContain(image);
      expect(at[0]!).toBeLessThan(size[0]);
      expect(at[1]!).toBeLessThan(size[1]);
    }
  }, 60_000);
  it('shows students no class or chapter numbers, and draws no scale bar', () => {
    expect(JSON.stringify(shown(content))).not.toMatch(/\b(class|chapter|grade) \d/i);
    expect(SLIDES.some((s) => s.scale)).toBe(false);
  });
});
