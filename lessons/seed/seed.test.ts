import { describe, expect, it } from 'vitest';
import { content, image, OPENED, SLIDES, STAGES, VIEWS, WHOLE } from './content';
import { explain, goals, LAST, missing, NEEDS, stageOf, STAGE_TEXT, type Setup } from './germination';

const ALL: Setup = { water: true, air: true, warmth: true };
/** All eight ways of giving or not giving the three things. */
const SETUPS: Setup[] = Array.from({ length: 8 }, (_, i) => ({ water: !!(i & 1), air: !!(i & 2), warmth: !!(i & 4) }));

describe('germination', () => {
  it('starts as a dry seed, whatever it is given', () => {
    for (const s of SETUPS) { expect(stageOf(s, 0)).toBe(0); expect(explain(s, 0).head).toBe('Just set up'); }
  });
  it('sprouts only with water, air and warmth together', () => {
    for (const s of SETUPS) expect(stageOf(s, LAST), JSON.stringify(s)).toBe(missing(s).length ? 0 : LAST);
  });
  it('goes forward one stage at a time and stays within the photos', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((w) => stageOf(ALL, w))).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(stageOf(ALL, 99)).toBe(LAST);
    expect(stageOf(ALL, -3)).toBe(0);
  });
  it('says what is lacking', () => {
    expect(explain({ ...ALL, water: false }, LAST).why).toContain('no water');
    expect(explain({ ...ALL, air: false }, LAST).why).toContain('no air');
    expect(explain({ ...ALL, warmth: false }, LAST).why).toContain('too cold');
    const none = explain({ water: false, air: false, warmth: false }, 3).why;
    for (const word of ['water', 'air', 'cold']) expect(none).toContain(word);
    expect(explain(ALL, 1).why).toContain('radicle');
    expect(explain(ALL, LAST).head).toBe('Seedling');
  });
  it('counts a challenge only after the long wait, and only for a fair test', () => {
    expect(goals(ALL, LAST - 1)).toEqual([]);
    expect(goals(ALL, LAST)).toEqual(['seedling']);
    for (const need of NEEDS) expect(goals({ ...ALL, [need]: false }, LAST)).toEqual([need]);
    expect(goals({ water: false, air: false, warmth: true }, LAST)).toEqual([]);
  });
});

describe('the seed', () => {
  const [w, h] = image('stages').size;
  it('has a photo box and words for every stage, with every name inside its box', () => {
    expect(STAGES).toHaveLength(LAST + 1);
    expect(STAGE_TEXT).toHaveLength(LAST + 1);
    for (const { box: [x, y, bw, bh], marks } of STAGES) {
      expect(x + bw).toBeLessThanOrEqual(w); expect(y + bh).toBeLessThanOrEqual(h);
      for (const m of marks) {
        expect(m.at[0], m.name).toBeGreaterThan(x); expect(m.at[0], m.name).toBeLessThan(x + bw);
        expect(m.at[1], m.name).toBeGreaterThan(y); expect(m.at[1], m.name).toBeLessThan(y + bh);
      }
    }
  });
  it('shows the stages in order from left to right', () => {
    STAGES.slice(1).forEach((s, i) => expect(s.box[0]).toBeGreaterThan(STAGES[i]!.box[0]));
  });
  it('names the four parts needed for the practical on the opened seed', () => {
    expect(OPENED.map((p) => p.id)).toEqual(['coat', 'cotyledon', 'plumule', 'radicle']);
    expect(WHOLE.map((p) => p.id)).toEqual(['coat', 'hilum']);
    expect(WHOLE.find((p) => p.id === 'hilum')!.beyond).toBe(true);
    for (const p of OPENED) {
      const r = p.real!;
      expect(r.at[0]).toBeLessThan(r.size[0]); expect(r.at[1]).toBeLessThan(r.size[1]); expect(r.span).toBeGreaterThan(0);
    }
  });
  it('keeps every label on the fruit and travel photos inside the picture', () => {
    expect(VIEWS.map((v) => v.tab)).toEqual(['Pea pod', 'Wind', 'Animals', 'Water']);
    for (const view of VIEWS) for (const l of view.labels) {
      const [pw, ph] = image(view.id).size;
      expect(l.at[0], l.id).toBeLessThanOrEqual(pw); expect(l.at[1], l.id).toBeLessThanOrEqual(ph);
    }
  });
  it('draws a scale bar only on the photo taken on squared paper', () => {
    expect(SLIDES.filter((s) => s.scale).map((s) => s.id)).toEqual(['broadbean']);
  });
  it('credits every picture it shows', () => {
    const used = [...SLIDES.map((s) => s.id), ...VIEWS.map((v) => v.id), 'stages'];
    for (const id of used) expect(content.credits.map((c) => c.id)).toContain(id);
  });
});
