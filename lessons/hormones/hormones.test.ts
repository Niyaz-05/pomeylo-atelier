import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARE, content, GLANDS, image, SIZES, type PhotoName } from './content';
import { CASES, grow, HORMONES } from './plants';
import { act, HIGH, insulin, REST, released, step, WATCH, watch, zone, type Action, type Pancreas, type Sugar, type Watch } from './sugar';

/** Runs the model for `seconds`, optionally doing one thing first. */
function run(from: { s: Sugar; w: Watch }, seconds: number, pancreas: Pancreas, action: Action | null = null) {
  let { s, w } = from;
  if (action) { w = watch(w, action, s, s, 0, pancreas); s = act(s, action); }
  let peak = s.level, least = s.level;
  for (let i = 0; i < seconds * 10; i++) {
    const next = step(s, 0.1, pancreas);
    w = watch(w, null, s, next, 0.1, pancreas);
    s = next; peak = Math.max(peak, s.level); least = Math.min(least, s.level);
  }
  return { s, w, peak, least };
}
const start = { s: REST, w: WATCH };

describe('the blood sugar model', () => {
  it('stays at the usual level when nothing happens', () => {
    expect(run(start, 30, 'healthy').s.level).toBeCloseTo(100, 0);
  });
  it('releases more insulin the higher the sugar is, and much less from a weak pancreas', () => {
    expect(released(150, 'healthy')).toBeGreaterThan(released(100, 'healthy'));
    expect(released(80, 'healthy')).toBeLessThan(released(100, 'healthy'));
    expect(released(150, 'little')).toBeLessThan(released(150, 'healthy') / 5);
  });
  it('brings a healthy body back to usual after a meal, without going low', () => {
    const r = run(start, 30, 'healthy', 'meal');
    expect(r.peak).toBeGreaterThan(HIGH); expect(zone(r.s.level)).toBe('usual'); expect(zone(r.least)).toBe('usual');
    expect(r.w.done).toEqual(['meal']);
  });
  it('leaves sugar high with little insulin, and a dose brings it down', () => {
    const high = run(start, 30, 'little', 'meal');
    expect(zone(high.s.level)).toBe('high'); expect(high.w.done).toEqual(['stays']);
    const after = run(high, 8, 'little', 'dose');
    expect(after.w.done).toContain('rescue'); expect(zone(after.least)).toBe('usual');
    expect(insulin(act(REST, 'dose'), 'little')).toBeGreaterThan(insulin(REST, 'little'));
  });
  it('can be pushed too low by too much insulin, and recovers', () => {
    let s = REST;
    for (let i = 0; i < 4; i++) s = act(s, 'dose');
    const r = run({ s, w: WATCH }, 60, 'healthy');
    expect(zone(r.least)).toBe('low'); expect(zone(r.s.level)).toBe('usual');
  });
  it('lowers sugar with exercise', () => {
    expect(run(start, 5, 'healthy', 'exercise').s.level).toBeLessThan(97);
  });
});

describe('the plant model', () => {
  it('shows a different change for each hormone', () => {
    expect(grow('auxin', 100).bend).toBeGreaterThan(0);
    expect(grow('gibberellin', 100).tall).toBeGreaterThan(grow('auxin', 100).tall);
    expect(grow('cytokinin', 100).cells).toBeGreaterThan(grow(null, 100).cells);
    expect(grow('abscisic', 100)).toMatchObject({ wilt: 1, tall: 1 });
    for (const h of HORMONES) expect(grow(h.id, 0)).toEqual({ tall: 1, bend: 0, cells: 4, wilt: 0 });
  });
  it('asks about all four', () => {
    expect(CASES.map((c) => c.answer).sort()).toEqual(HORMONES.map((h) => h.id).sort());
  });
});

describe('the hormones content', () => {
  it('has pictures of the size it says, with every label on them', async () => {
    const { default: sharp } = await import('sharp');
    for (const [name, [w, h]] of Object.entries(SIZES)) {
      const file = `lessons/hormones/public${image(name as PhotoName)}`;
      expect(fs.existsSync(file), file).toBe(true);
      expect(await sharp(file).metadata()).toMatchObject({ width: w, height: h });
    }
    for (const c of CARE) for (const l of c.labels) { expect(l.at[0]).toBeLessThan(SIZES[c.id][0]); expect(l.at[1]).toBeLessThan(SIZES[c.id][1]); }
  }, 60_000);
  it('credits every photograph and the 3D data', () => {
    const ids = content.credits.map((c) => c.id);
    for (const name of Object.keys(SIZES).filter((n) => n !== 'plant')) expect(ids).toContain(name);
    expect(ids).toContain('body');
  });
  it('has every drawn gland in the body model, and no reproductive organs', () => {
    const bytes = fs.readFileSync('lessons/hormones/public/models/body.glb');
    const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()) as { nodes: { name: string }[] };
    const names = json.nodes.map((n) => n.name);
    for (const g of GLANDS) for (const n of g.nodes) expect(names).toContain(n);
    expect(names.join()).not.toMatch(/testis|ovar|uterus|penis/i);
  });
});
