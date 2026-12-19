import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { content, PARTS, SLIDES } from './content';
import { explain, goals, GROWS, JOINS, LANDS, life, naming, type Source } from './pollination';

/** What students can read: the differences' book source is for teachers only and is never shown. */
const shown = (c: typeof content) => ({ ...c, differences: c.differences?.map(({ source: _, ...d }) => d) });

const SOURCES: Source[] = ['self', 'same-plant', 'other-plant', 'none'];
const POLLEN = SOURCES.filter((s) => s !== 'none');

describe('pollination to seed', () => {
  it('starts with nothing done, whatever pollen is chosen', () => {
    for (const s of SOURCES) expect(life(s, 0)).toEqual({ step: 'ready', arrive: 0, tube: 0, fertilised: false, fruit: 0 });
  });
  it('goes in the book’s order: pollination, tube, fertilisation, seeds', () => {
    for (const s of POLLEN) {
      const steps: string[] = [];
      for (let i = 0; i <= 100; i++) { const { step } = life(s, i / 100); if (steps.at(-1) !== step) steps.push(step); }
      expect(steps).toEqual(['ready', 'travel', 'pollinated', 'tube', 'fertilised', 'seed']);
    }
  });
  it('lets no step run ahead of the one before it', () => {
    for (let t = 0; t <= 1; t += 0.01) {
      const l = life('self', t);
      if (l.tube > 0) expect(l.arrive).toBe(1);
      if (l.fertilised) expect(l.tube).toBe(1);
      if (l.fruit > 0) expect(l.fertilised).toBe(true);
    }
    expect(LANDS).toBeLessThan(GROWS);
    expect(life('self', JOINS - 0.01).fertilised).toBe(false);
    expect(life('self', 9).fruit).toBe(1);
  });
  it('never makes a tube or a seed without pollen', () => {
    for (const t of [0.3, 0.7, 1]) expect(life('none', t)).toMatchObject({ arrive: 0, tube: 0, fertilised: false, fruit: 0 });
    expect(life('none', 1).step).toBe('nothing');
    expect(explain('none', 1).head).toBe('No seed');
  });
  it('names self and cross, and sends the same-plant case to the textbook', () => {
    expect(naming('self')).toBe('Self-pollination');
    expect(naming('other-plant')).toBe('Cross-pollination');
    expect(naming('same-plant')).toContain('use your textbook’s meaning');
    expect(naming('same-plant')).not.toMatch(/self|cross/i);
    expect(naming('none')).toContain('no pollination');
  });
  it('says what happens at each step', () => {
    expect(explain('self', 0.1).why).toContain('own anthers');
    expect(explain('other-plant', 0.1).why).toContain('another plant');
    expect(explain('self', 0.24).head).toBe('Pollination');
    expect(explain('self', 0.4).why).toContain('down the style');
    expect(explain('self', 0.7).why).toContain('zygote');
    expect(explain('self', 1).why).toContain('fruit');
  });
  it('counts a challenge only at the end', () => {
    expect(goals('self', 0.99)).toEqual([]);
    expect(SOURCES.map((s) => goals(s, 1)[0])).toEqual(['self', 'same', 'cross', 'control']);
  });
});

describe('the flower lesson', () => {
  it('names every part the book asks for, each with a real photo point inside the picture', () => {
    expect(PARTS.map((p) => p.id)).toEqual(['sepal', 'petal', 'stamen', 'anther', 'stigma', 'style', 'ovary', 'ovule']);
    for (const { real } of PARTS) {
      expect(real!.at[0]).toBeLessThan(real!.size[0]);
      expect(real!.at[1]).toBeLessThan(real!.size[1]);
      expect(real!.span).toBeGreaterThan(0);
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
  it('keeps every label and mark inside its picture', () => {
    const points = [
      ...SLIDES.flatMap((s) => s.labels.map((l) => [l.at, s.size] as const)),
      ...content.compare!.flatMap((c) => [c.left, c.right].flatMap((s) => s.marks!.map((m) => [m.at, s.size] as const))),
      ...content.quiz.filter((q) => q.mark).map((q) => [q.mark!, q.size] as const),
    ];
    for (const [at, size] of points) {
      expect(at[0]).toBeLessThan(size[0]);
      expect(at[1]).toBeLessThan(size[1]);
    }
  });
  it('draws a scale bar only where a length came with the photo', () => {
    expect(SLIDES.filter((s) => s.scale).map((s) => s.id)).toEqual(['cut-flower', 'ovary', 'pollen', 'tube']);
  });
  it('has, and credits, every picture it shows, at the size it says', async () => {
    const { default: sharp } = await import('sharp');
    const used = [...SLIDES, ...content.quiz, ...content.compare!.flatMap((c) => [c.left, c.right]), ...PARTS.map((p) => p.real!)];
    for (const { image, size } of used) {
      const file = resolve(import.meta.dirname, 'public', image.slice(1));
      expect(existsSync(file), image).toBe(true);
      const m = await sharp(file).metadata();
      expect([m.width, m.height], image).toEqual(size);
      expect(content.credits.map((c) => `/img/${c.id}.webp`)).toContain(image);
    }
  }, 60_000);
  it('shows students no class or chapter numbers', () => {
    const screen = readFileSync(resolve(import.meta.dirname, 'SeedScreen.tsx'), 'utf8');
    for (const words of [JSON.stringify(shown(content)), screen]) expect(words).not.toMatch(/\b(class|chapter|grade) \d/i);
  });
  it('never speaks of one book against another', () => {
    const files = ['SeedScreen.tsx', 'FlowerScreen.tsx', 'pollination.ts'].map((f) => readFileSync(resolve(import.meta.dirname, f), 'utf8'));
    for (const words of [JSON.stringify(content), ...files]) expect(words).not.toMatch(/\b(both|two) books|\b(one|another) (book\b|says)|books differ/i);
  });
});
