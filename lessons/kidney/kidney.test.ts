import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BODY, content, MODELS, SLIDES } from './content';
import { PARTS, place, tracks } from './Nephron3D';
import { explain, fate, goals, inUrine, KINDS, takenBack, urine, type Setting, type Waste, type Water } from './nephron';

const usual: Setting = { water: 'enough', waste: 'usual', takeBack: true };
const ALL: Setting[] = (['short', 'enough', 'spare'] as Water[]).flatMap((water) =>
  (['usual', 'extra'] as Waste[]).flatMap((waste) => [true, false].map((takeBack) => ({ water, waste, takeBack }))));
const kind = (id: string) => KINDS.find((k) => k.id === id)!;
const nodes = (file: string) => {
  const glb = fs.readFileSync(`lessons/kidney/public/models/${file}`);
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] };
  return json.nodes.map((n) => n.name).sort();
};

describe('the filter unit model', () => {
  it('never lets blood cells or large proteins through', () => {
    for (const s of ALL) for (const id of ['cell', 'protein']) {
      expect(fate(kind(id), s)).toEqual({ filtered: 0, back: 0, urine: 0 });
      expect(inUrine(kind(id), s)).toBe('No');
    }
  });
  it('takes back all glucose and amino acids, and most water and salts', () => {
    for (const s of ALL.filter((x) => x.takeBack)) {
      expect(inUrine(kind('food'), s)).toBe('No');
      expect(takenBack('water', s)).toBeGreaterThan(0.5);
      expect(takenBack('salt', s)).toBeGreaterThan(0.5);
      expect(inUrine(kind('urea'), s)).toBe('Yes');
    }
  });
  it('loses everything filtered when taking back is off', () => {
    const off = { ...usual, takeBack: false };
    for (const k of KINDS.filter((x) => x.filtered)) { expect(fate(k, off).back).toBe(0); expect(inUrine(k, off)).toBe('Yes'); }
    expect(urine(off).amount).toBe('flood');
    expect(explain(off).why).toContain('could not survive');
  });
  it('makes more urine with more spare water and with more waste', () => {
    const water = (s: Partial<Setting>) => fate(kind('water'), { ...usual, ...s }).urine;
    expect(water({ water: 'short' })).toBeLessThan(water({ water: 'enough' }));
    expect(water({ water: 'enough' })).toBeLessThan(water({ water: 'spare' }));
    for (const w of ['short', 'enough', 'spare'] as const) expect(water({ water: w, waste: 'extra' })).toBeGreaterThan(water({ water: w }));
    expect(water({ water: 'short' })).toBeGreaterThan(0);
    expect(fate(kind('salt'), { ...usual, waste: 'extra' }).urine).toBeGreaterThan(fate(kind('salt'), usual).urine);
    expect([urine({ ...usual, water: 'short' }).amount, urine(usual).amount, urine({ ...usual, water: 'spare' }).amount]).toEqual(['tiny', 'normal', 'large']);
  });
  it('counts each challenge only for its own set-up', () => {
    expect(goals(usual)).toEqual([]);
    expect(goals({ ...usual, water: 'short' })).toEqual(['save']);
    expect(goals({ ...usual, water: 'short', waste: 'extra' })).toEqual([]);
    expect(goals({ ...usual, water: 'spare' })).toEqual(['flush']);
    expect(goals({ ...usual, water: 'spare', takeBack: false })).toEqual(['lost']);
  });
});

describe('the moving dots', () => {
  it('follow the fates of the model in every setting', () => {
    for (const s of ALL) {
      const all = tracks(s);
      for (const k of KINDS) {
        const own = all.filter((t) => t.kind === k.id), f = fate(k, s);
        expect(own).toHaveLength(k.dots);
        expect(own.filter((t) => t.to === 'back')).toHaveLength(f.back);
        expect(own.filter((t) => t.to === 'urine')).toHaveLength(f.urine);
      }
    }
  }, 60_000); // Every way of every dot is laid out twelve times; slow on a busy computer.
  it('end at the vein if in the blood, and at the bottom of the collecting tube if in the urine', () => {
    for (const t of tracks(usual)) {
      const end = place(t, 0.999999);
      if (t.to === 'urine') { expect(end.y).toBeLessThan(-2); expect(end.x).toBeGreaterThan(2); }
      else { expect(end.x).toBeGreaterThan(3.2); expect(end.y).toBeGreaterThan(1.6); }
    }
  });
});

describe('the words and pictures', () => {
  it('names the four parts of the urinary system and draws every part', () => {
    expect(BODY.slice(0, 4).map((p) => p.name)).toEqual(['Kidneys', 'Ureters', 'Urinary bladder', 'Urethra']);
    const drawn = nodes('body.glb');
    expect(drawn).toContain('skin');
    for (const part of BODY) {
      for (const n of part.nodes) expect(drawn).toContain(n);
      for (const photo of part.photos ?? []) {
        expect(fs.existsSync(`lessons/kidney/public${photo.image}`)).toBe(true);
        expect(photo.at[0]).toBeLessThan(photo.size[0]); expect(photo.at[1]).toBeLessThan(photo.size[1]);
      }
    }
  });
  it('ships only the one kidney and nothing else from the lab model', () => {
    expect(nodes('kidney.glb')).toEqual(MODELS.kidney!.parts.flatMap((p) => p.nodes).sort());
  });
  it('tags the words the book does not use', () => {
    expect(MODELS.kidney!.parts.filter((p) => p.beyond).map((p) => p.id)).toEqual(['outer', 'pyramids', 'cups', 'pelvis']);
    expect(PARTS.filter((p) => p.beyond).map((p) => p.id)).toEqual(['duct']);
  });
  it('credits every picture it shows', () => {
    const used = [...SLIDES.map((s) => s.image), ...content.quiz.map((q) => q.image), ...BODY.flatMap((p) => p.photos?.map((x) => x.image) ?? [])];
    for (const image of used) expect(content.credits.map((c) => `/img/${c.id}.webp`)).toContain(image);
  });
});
