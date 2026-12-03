import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content, MODELS, QUIZ, SLIDES } from './content';
import { AXIS, meet, rays } from './rays';
import { focus, goals, type Distance, type Glasses, type Kind, type Setting } from './seeing';

const s = (kind: Kind, distance: Distance, glasses: Glasses = 'none'): Setting => ({ kind, distance, glasses, light: 'room' });
const nodes = (file: string) => {
  const glb = fs.readFileSync(`lessons/eye/public/models/${file}`);
  return (JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] }).nodes.map((n) => n.name);
};

describe('the focusing model', () => {
  it('lets a usual eye see from 25 cm to far, with a thicker lens for near things', () => {
    for (const d of ['far', 'middle', 'near'] as const) expect(focus(s('normal', d)).where).toBe('on');
    expect(focus(s('normal', 'near')).lens).toBeGreaterThan(focus(s('normal', 'far')).lens);
  });
  it('puts the image in front for near-sight, and a concave lens corrects it', () => {
    expect(focus(s('nearsight', 'far')).where).toBe('front');
    expect(focus(s('nearsight', 'near')).where).toBe('on');
    expect(focus(s('nearsight', 'far', 'concave')).where).toBe('on');
    expect(focus(s('nearsight', 'far', 'convex')).blur).toBeGreaterThan(focus(s('nearsight', 'far')).blur);
  });
  it('puts the image behind for far-sight and older eyes at 25 cm, and a convex lens corrects it', () => {
    for (const kind of ['farsight', 'older'] as const) {
      expect(focus(s(kind, 'near')).where).toBe('behind');
      expect(focus(s(kind, 'near', 'convex')).where).toBe('on');
    }
    expect(focus(s('older', 'far', 'convex')).where).toBe('front'); // why bifocals have two parts
  });
  it('blurs less with a small pupil', () => {
    expect(focus({ ...s('nearsight', 'far'), light: 'bright' }).blur).toBeLessThan(focus({ ...s('nearsight', 'far'), light: 'dim' }).blur);
  });
  it('draws rays that meet where the model says, crossed over so the image is upside down', () => {
    for (const set of [s('normal', 'far'), s('nearsight', 'far'), s('farsight', 'near')]) {
      const x = meet(focus(set).error);
      for (const path of rays(set, -0.0022)) {
        const a = path[2]!, b = path.at(-1)!;
        expect(a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]))).toBeCloseTo(AXIS - 0.0022, 6);
        expect(path[0]![1]).toBeGreaterThan(b[1] - 0.0015); // light from the top lands low
      }
    }
  });
  it('counts each challenge only for its own set-up', () => {
    expect(goals(s('normal', 'far'))).toEqual([]);
    expect(goals(s('normal', 'near'))).toEqual(['near']);
    expect(goals(s('nearsight', 'far', 'concave'))).toEqual(['myopia']);
    expect(goals(s('farsight', 'near', 'convex'))).toEqual(['hypermetropia']);
    expect(goals({ ...s('older', 'far'), light: 'bright' })).toEqual(['pupil']);
  });
});

describe('the words, models and pictures', () => {
  it('draws every part from the model files, and leaves nothing unnamed', () => {
    for (const model of [MODELS.socket!, MODELS.cut!]) {
      const have = nodes(model.url.split('/').pop()!);
      for (const p of model.parts) expect(p.nodes.some((n) => have.includes(n)), p.id).toBe(true);
      for (const n of have) expect(model.parts.some((p) => p.nodes.includes(n)), n).toBe(true);
    }
  });
  it('has six pages ending in an 8-question quiz', () => {
    expect(content.pages).toHaveLength(6);
    expect(content.pages.at(-1)!.id).toBe('quiz');
    expect(QUIZ).toHaveLength(8);
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
  });
  it('keeps every label on its picture and credits every picture', () => {
    for (const slide of SLIDES) for (const l of slide.labels) { expect(l.at[0]).toBeLessThan(slide.size[0]); expect(l.at[1]).toBeLessThan(slide.size[1]); }
    const used = [...SLIDES.map((x) => x.image), ...QUIZ.map((q) => q.image), ...Object.values(MODELS).flatMap((m) => m.parts.flatMap((p) => (p.real ? [p.real.image] : [])))];
    for (const image of used) {
      expect(fs.existsSync(`lessons/eye/public${image}`), image).toBe(true);
      expect(content.credits.map((c) => `/img/${c.id}.webp`)).toContain(image);
    }
  });
});
