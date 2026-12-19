import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHALLENGES, content, SLIDES, STEPS } from './content';
import { amoeba, chromatids, counts, plasmodium, seen, STEP_COUNT, type Chromatid, type Kind } from './division';

/** What students can read: the differences' book source is for teachers only and is never shown. */
const shown = (c: typeof content) => ({ ...c, differences: c.differences?.map(({ source: _, ...d }) => d) });

const KINDS: Kind[] = ['mitosis', 'meiosis', 'binary', 'multiple'];
const chromosomes = (list: Chromatid[], keep: (c: Chromatid) => boolean) => list.filter(keep).map((c) => c.chromosome).sort();
const file = (url: string) => `lessons/cell-division/public${url}`;

describe('the steps', () => {
  it('has words for every step of every model, and a place for every named part', () => {
    for (const kind of KINDS) {
      expect(STEPS[kind], kind).toHaveLength(STEP_COUNT[kind]);
      expect(new Set(STEPS[kind].map((s) => s.id)).size).toBe(STEPS[kind].length);
      for (const s of STEPS[kind]) {
        expect(s.text.length, s.id).toBeGreaterThan(20);
        expect(s.parts.length, s.id).toBeGreaterThan(0);
        for (const p of s.parts) {
          expect(s.anchors[p.id], `${kind}/${s.id}/${p.id}`).toHaveLength(3);
          if (p.real) {
            expect(fs.existsSync(file(p.real.image)), p.real.image).toBe(true);
            expect(p.real.at[0]).toBeLessThan(p.real.size[0]);
            expect(p.real.at[1]).toBeLessThan(p.real.size[1]);
          }
        }
        if (s.photo) expect(fs.existsSync(file(s.photo.image)), s.photo.image).toBe(true);
      }
    }
  });
  it('shows no photo where there is none to show honestly', () => {
    expect(STEPS.binary.every((s) => !s.photo)).toBe(true);
    for (const id of ['start', 'copy', 'again', 'join']) expect(STEPS.meiosis.find((s) => s.id === id)!.photo, id).toBeUndefined();
  });
  it('asks challenges that can be answered', () => {
    for (const kind of ['mitosis', 'meiosis'] as const) {
      const { count, find } = CHALLENGES[kind];
      const last = STEPS[kind].findIndex((s) => s.id === (kind === 'mitosis' ? 'two' : 'four'));
      expect(count.options).toContain(count.answer);
      expect(count.answer).toBe(counts(kind, last).each);
      expect(STEPS[kind].map((s) => s.id)).toContain(find.step);
    }
  });
});

describe('mitosis', () => {
  it('ends with two cells that each have one copy of every chromosome', () => {
    expect(counts('mitosis', 0)).toEqual({ cells: 1, each: 4 });
    expect(counts('mitosis', 5)).toEqual({ cells: 2, each: 4 });
    const end = chromatids('mitosis', 5);
    for (const up of [true, false]) expect(chromosomes(end, (c) => c.pos[1] > 0 === up)).toEqual([0, 1, 2, 3]);
  });
  it('lines the chromosomes up across the middle, still joined, then pulls the copies apart', () => {
    for (const c of seen('mitosis', 3)) { expect(c.pos[1]).toBe(0); expect(c.open).toBe(0); }
    for (const c of chromatids('mitosis', 4)) {
      expect(Math.sign(c.pos[1])).toBe(c.side);
      expect(Math.abs(c.pos[1])).toBeGreaterThan(1);
      expect(c.open).toBe(1);
    }
  });
  it('shows no separate chromosomes before they coil up', () => {
    expect(seen('mitosis', 0)).toHaveLength(0);
    expect(seen('mitosis', 1)).toHaveLength(0);
    expect(seen('mitosis', 2)).toHaveLength(8);
  });
});

describe('meiosis', () => {
  it('halves the number through one, two and four cells, and joining restores it', () => {
    expect([0, 2, 4, 6, 7].map((s) => counts('meiosis', s))).toEqual([
      { cells: 1, each: 4 }, { cells: 1, each: 4 }, { cells: 2, each: 2 }, { cells: 4, each: 2 }, { cells: 1, each: 4 },
    ]);
  });
  it('puts the two chromosomes of each pair on opposite sides, copies still joined', () => {
    for (const step of [2, 3, 4]) {
      const list = chromatids('meiosis', step).filter((c) => c.colour < 2);
      for (const long of [true, false]) {
        const [a, b] = [0, 1].map((colour) => list.filter((c) => c.long === long && c.colour === colour));
        expect(new Set(a!.map((c) => c.pos[1])).size).toBe(1);
        expect(Math.sign(a![0]!.pos[1])).toBe(-Math.sign(b![0]!.pos[1]));
        expect(a!.every((c) => c.open === 0)).toBe(true);
      }
    }
  });
  it('gives each of the four cells one long and one short chromosome', () => {
    const end = seen('meiosis', 6);
    expect(end).toHaveLength(8);
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      const here = end.filter((c) => Math.sign(c.pos[0]) === x && Math.sign(c.pos[1]) === y);
      expect(here.map((c) => c.long).sort()).toEqual([false, true]);
    }
  });
  it('mixes the colours, so that not all four cells are alike', () => {
    const end = seen('meiosis', 6);
    const mixes = [-1, 1].map((y) => end.filter((c) => Math.sign(c.pos[1]) === y).map((c) => `${c.long}-${c.colour}`).sort().join());
    expect(mixes[0]).not.toBe(mixes[1]);
  });
  it('ends with four chromosomes: two from one sex cell and two from the other', () => {
    const end = seen('meiosis', 7);
    expect(end).toHaveLength(4);
    expect(end.filter((c) => c.colour === 2)).toHaveLength(2);
    expect(end.map((c) => c.long).sort()).toEqual([false, false, true, true]);
  });
});

describe('fission', () => {
  it('splits an Amoeba into two, nucleus first', () => {
    expect(amoeba(0)).toMatchObject({ two: false, nuclei: 0, waist: 0 });
    expect(amoeba(1).nuclei).toBeGreaterThan(0.5);
    expect(amoeba(1).waist).toBe(0);
    expect(amoeba(2).two).toBe(false);
    expect(amoeba(2).waist).toBeGreaterThan(0.6);
    expect(amoeba(3).two).toBe(true);
  });
  it('gives Plasmodium many nuclei before many cells', () => {
    expect(plasmodium(0).nuclei).toBe(1);
    expect(plasmodium(1).nuclei).toBeGreaterThan(2);
    expect(plasmodium(1).cut).toBe(0);
    expect(plasmodium(2).cut).toBe(1);
    expect(plasmodium(3).host).toBeLessThan(0.3);
  });
});

describe('what students read', () => {
  it('tags the stage names as beyond the book', () => {
    for (const l of SLIDES.flatMap((s) => s.labels)) if (/phase/.test(l.text)) expect(l.beyond, l.name).toBe(true);
  });
  it('never mentions a class or chapter number', () => {
    expect(JSON.stringify([shown(content), STEPS])).not.toMatch(/class \d|chapter/i);
  });
});
