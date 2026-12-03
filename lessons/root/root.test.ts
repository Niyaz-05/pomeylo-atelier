import fs from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { FIELD, PARTS, QUIZ, SIZES, SLIDES } from './content';
import { GAP, TIP, TOP, ZONE, cutAway, faceTissue, inner, layerAt, makeHairs, radius, waterPaths } from './root';
import { START as FIND, TASKS, answer } from './tasks';
import { CHALLENGES, START, flow, met, rateWord, soilWord, story, type Settings } from './water';

describe('the shape of the root', () => {
  it('ends in a point at the tip and is widest higher up', () => {
    expect(radius(TIP)).toBe(0);
    expect(radius(TIP + 0.2)).toBeGreaterThan(0.2);
    expect(radius(TOP)).toBeGreaterThan(radius(TIP + 0.5));
  });
  it('has a cap that covers the tip and thins out above the growing region', () => {
    expect(inner(ZONE.capEnd)).toBe(0);
    expect(inner(TIP + 0.7)).toBeLessThan(radius(TIP + 0.7));
    expect(inner(ZONE.capTop + 0.01)).toBeCloseTo(radius(ZONE.capTop + 0.01));
  });
  it('shows, from the tip upwards: cap, growing region, grown tissues', () => {
    for (const side of ['left', 'right'] as const) {
      expect(faceTissue(0.3, TIP + 0.15, side)).toBe('cap');
      expect(faceTissue(0.3, ZONE.meristemTop - 0.3, side)).toBe('meristem');
      expect(faceTissue(0.95, 0, side)).toBe('epidermis');
      expect(faceTissue(0.6, 0, side)).toBe('cortex');
      expect(faceTissue(0.4, 0, side)).toBe('endodermis');
      expect(faceTissue(0.05, 0, side)).toBe('xylem');
    }
  });
  it('shows a xylem arm on one cut face and phloem on the other', () => {
    expect(faceTissue(0.22, 0, 'left')).toBe('xylem');
    expect(faceTissue(0.25, 0, 'right')).toBe('phloem');
  });
  it('has four xylem arms with phloem between them', () => {
    for (const arm of [-62, 28, 118, 208]) {
      expect(layerAt(0.27, arm)).toBe('xylem');
      expect(layerAt(0.25, arm + 45)).toBe('phloem');
    }
  });
});

describe('root hairs', () => {
  const hairs = makeHairs();
  it('grow only in the hair zone, above the growing region, and not where the wedge was cut', () => {
    for (const h of hairs) {
      expect(h.y).toBeGreaterThanOrEqual(ZONE.hairLow);
      expect(h.y).toBeLessThanOrEqual(ZONE.hairHigh);
      expect(cutAway(h.deg), `${h.deg}`).toBe(false);
    }
    expect(ZONE.hairLow).toBeGreaterThan(ZONE.meristemTop);
    expect(Math.abs(GAP[0])).toBe(GAP[1]);
  });
  it('are shortest where they are youngest, near the tip', () => {
    const mean = (from: number, to: number) => {
      const some = hairs.filter((h) => h.y >= from && h.y < to);
      return some.reduce((a, h) => a + h.length, 0) / some.length;
    };
    expect(mean(ZONE.hairLow, ZONE.hairLow + 0.4)).toBeLessThan(mean(0.5, 1.2) * 0.7);
  });
  it('come out the same every time', () => {
    expect(makeHairs()).toEqual(hairs);
  });
});

describe('the way of the water', () => {
  it('starts outside the root, goes in to the xylem, only rises after entering and leaves at the top', () => {
    const paths = waterPaths();
    expect(paths.length).toBeGreaterThan(6);
    for (const path of paths) {
      const out = (p: number[]) => Math.hypot(p[0]!, p[2]!);
      expect(out(path[0]!)).toBeGreaterThan(radius(path[0]![1]!) + 0.5);
      expect(out(path[6]!)).toBeLessThan(0.4);
      expect(path.at(-1)![1]).toBeGreaterThan(TOP);
      path.slice(2).forEach((p, i) => expect(p[1]).toBeGreaterThanOrEqual(path[i + 1]![1]! - 1e-9));
    }
  });
});

describe('water moving up', () => {
  const at = (soil: number, day: boolean, minerals: boolean): Settings => ({ soil, day, minerals });
  it('is mostly pulled by the leaves in the daytime', () => {
    const f = flow(at(1, true, true));
    expect(f.main).toBe('pull');
    expect(f.pull).toBeGreaterThan(f.push * 2);
    expect(f.total).toBeCloseTo(1);
  });
  it('depends more on root pressure at night', () => {
    expect(flow(at(1, false, true)).main).toBe('push');
    expect(flow(at(1, false, true)).total).toBeLessThan(flow(at(1, true, true)).total);
  });
  it('has no root pressure when no minerals are taken in', () => {
    expect(flow(at(1, false, false)).push).toBe(0);
    expect(flow(at(1, false, false)).total).toBeLessThan(0.1);
    expect(story(at(1, false, false))).toContain('no root pressure');
  });
  it('stops in dry soil and never falls as the soil gets wetter', () => {
    expect(flow(at(0, true, true))).toMatchObject({ total: 0, main: 'none' });
    let last = 0;
    for (let s = 0; s <= 1.0001; s += 0.05) {
      const t = flow(at(s, true, true)).total;
      expect(t).toBeGreaterThanOrEqual(last);
      last = t;
    }
  });
  it('is named in words', () => {
    expect([soilWord(0), soilWord(0.2), soilWord(0.4), soilWord(0.9)]).toEqual(['Dry', 'Little', 'Damp', 'Wet']);
    expect(rateWord(0)).toBe('None');
    expect(rateWord(1)).toBe('Fast');
  });
  it('starts with no challenge met, and every challenge can be met', () => {
    expect(met(START)).toEqual([]);
    expect(met(at(1, true, true))).toEqual(['fast']);
    expect(met(at(0.8, false, true))).toEqual(['push']);
    expect(met(at(0, true, true))).toEqual(['stop']);
    expect(CHALLENGES).toHaveLength(3);
  });
});

describe('find it', () => {
  it('moves on only for the right part, and asks only for parts on the model', () => {
    expect(answer(FIND, 'xylem')).toEqual({ at: 0, wrong: 'xylem' });
    expect(answer(FIND, 'hair')).toEqual({ at: 1, wrong: null });
    expect(answer(FIND, null)).toBe(FIND);
    const end = { at: TASKS.length, wrong: null };
    expect(answer(end, 'hair')).toBe(end);
    for (const t of TASKS) expect(PARTS.map((p) => p.id)).toContain(t.answer);
  });
});

describe('the words and pictures', () => {
  it('covers the words a student must learn', () => {
    const stories = [true, false].map((day) => story({ soil: 1, day, minerals: true }));
    const text = JSON.stringify([PARTS, SLIDES, FIELD, QUIZ, stories]).toLowerCase();
    for (const word of ['root hair', 'xylem', 'phloem', 'root pressure', 'transpiration', 'gravity', 'apical meristem', 'root nodule', 'rhizobium', 'vegetative propagation', 'respire']) expect(text, word).toContain(word);
  });
  it('tags the model parts that go beyond the book', () => {
    expect(PARTS.filter((p) => p.beyond).map((p) => p.id)).toEqual(['cortex', 'cap']);
  });
  it('has each real-root photo on disk with its labels inside it', () => {
    expect(FIELD).toHaveLength(5);
    for (const s of FIELD) {
      expect(fs.existsSync(`lessons/root/public${s.image}`), s.image).toBe(true);
      for (const l of s.labels) {
        expect(l.at[0]).toBeLessThan(s.size[0]);
        expect(l.at[1]).toBeLessThan(s.size[1]);
      }
    }
    for (const part of PARTS) if (part.real) {
      expect(part.real.at[0]).toBeLessThan(part.real.size[0]);
      expect(part.real.at[1]).toBeLessThan(part.real.size[1]);
    }
  });
  it('states each picture size correctly', async () => {
    for (const [name, size] of Object.entries(SIZES)) {
      const m = await sharp(`lessons/root/public/img/${name}.webp`).metadata();
      expect([m.width, m.height], name).toEqual(size);
    }
  }, 30_000);
});
