import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content, DYE_PARTS, PATH_PARTS, PLANT_PARTS, POTATO, SIZES, SLIDES, TENDRIL, bendParts, image, type PhotoName } from './content';
import { ANSWER, BEGIN, START, TRACES, bend, bendMet, dye, flow, nextTrace, redAt, tap, traced, type Light } from './paths';

describe('water and food', () => {
  it('pulls water faster by day, with vapour leaving the leaves, and pushes it from the roots at night', () => {
    const day = flow(START), night = flow({ ...START, time: 'night' });
    expect(day.water).toMatchObject({ driver: 'pull', vapour: true });
    expect(night.water).toMatchObject({ driver: 'push', vapour: false });
    expect(day.water.speed).toBeGreaterThan(night.water.speed);
  });
  it('lets food go up, down or both ways', () => {
    expect(flow({ ...START, sink: 'roots' }).food).toMatchObject({ up: false, down: true });
    expect(flow({ ...START, sink: 'tip' }).food).toMatchObject({ up: true, down: false });
    expect(flow(START).food).toMatchObject({ up: true, down: true });
  });
  it('can show one traveller at a time', () => {
    expect(flow({ ...START, show: 'water' }).food).toMatchObject({ shown: false, up: false, down: false });
    expect(flow({ ...START, show: 'food' }).water).toMatchObject({ shown: false, vapour: false });
  });
});

describe('tracing a path', () => {
  it('uses xylem only for water and phloem only for food', () => {
    expect(TRACES[0]!.stops).toEqual(['root', 'xylem', 'leaf']);
    expect(TRACES[1]!.stops).toEqual(['leaf', 'phloem', 'root']);
    expect(TRACES[2]!.stops).toEqual(['leaf', 'phloem', 'tip']);
    for (const trace of TRACES) trace.stops.forEach((s) => expect(PATH_PARTS.map((p) => p.id)).toContain(s));
  });
  it('moves on only with the right stop, and names a wrong one', () => {
    let p = tap(BEGIN, 'leaf');
    expect(p).toMatchObject({ step: 0, wrong: 'leaf' });
    p = tap(p, 'root');
    expect(p).toMatchObject({ step: 1, wrong: null });
    expect(tap(p, null)).toBe(p);
    p = tap(tap(p, 'xylem'), 'leaf');
    expect(traced(p)).toBe(true);
    expect(tap(p, 'root')).toBe(p);
    expect(nextTrace(p)).toEqual({ trace: 1, step: 0, wrong: null });
  });
  it('does not skip a path that is unfinished, and ends after the third', () => {
    expect(nextTrace(BEGIN)).toBe(BEGIN);
    let p = BEGIN;
    for (const trace of TRACES) { for (const stop of trace.stops) p = tap(p, stop); p = nextTrace(p); }
    expect(p.trace).toBe(TRACES.length);
    expect(traced(p)).toBe(false);
  });
});

describe('the red water test', () => {
  it('colours only the xylem', () => {
    expect(ANSWER).toBe('xylem');
    for (const t of [0, 30, 70, 100]) expect(dye(t).phloem).toBe(0);
  });
  it('climbs the stem before it reaches the leaf veins', () => {
    expect(dye(0)).toMatchObject({ rise: 0, leaves: 0 });
    expect(dye(40).rise).toBeGreaterThan(0.4); expect(dye(40).leaves).toBe(0);
    expect(dye(100)).toMatchObject({ rise: 1, leaves: 1 });
    for (let t = 1; t <= 100; t++) expect(dye(t).rise).toBeGreaterThanOrEqual(dye(t - 1).rise);
  });
  it('shows red dots in a slice only once the colour has passed the cut', () => {
    expect(redAt(0, 0)).toBe(false);
    expect(redAt(20, 0.9)).toBe(false);
    expect(redAt(20, 0.2)).toBe(true);
    expect(redAt(100, 0.92)).toBe(true);
  });
});

describe('bending', () => {
  it('turns towards the lamp, with the shaded side growing longer', () => {
    expect(bend('left', 100).angle).toBeLessThan(0); expect(bend('left', 100).longer).toBe('right');
    expect(bend('right', 100).angle).toBeGreaterThan(0); expect(bend('right', 100).longer).toBe('left');
  });
  it('stays straight under a lamp overhead, and does not bend before any time has passed', () => {
    expect(bend('above', 100)).toMatchObject({ angle: 0, longer: null });
    expect(bend('left', 0)).toMatchObject({ angle: 0, longer: null });
  });
  it('turns a tipped shoot upward, away from gravity', () => {
    const b = bend('tipped', 100);
    expect(b.longer).toBe('under');
    expect(Math.cos(b.start + b.angle)).toBeGreaterThan(Math.cos(b.start));
  });
  it('counts a goal only after a clear bend', () => {
    expect(bendMet('left', 20)).toBeNull(); expect(bendMet('above', 100)).toBeNull();
    for (const light of ['left', 'right', 'tipped'] as Light[]) expect(bendMet(light, 100)).toBe(light);
  });
  it('names the two sides after what happens to them', () => {
    expect(bendParts('left').map((p) => p.name)).toContain('Shaded side');
    expect(bendParts('tipped').map((p) => p.name)).toContain('Lower side');
    expect(bendParts('above').map((p) => p.id)).toEqual(['tip', 'lit', 'shade']);
  });
});

describe('the stem content', () => {
  it('has real pictures of the size it says, with every label on them', async () => {
    const { default: sharp } = await import('sharp');
    for (const [name, [w, h]] of Object.entries(SIZES)) {
      const file = `lessons/stem/public${image(name as PhotoName)}`;
      expect(fs.existsSync(file), file).toBe(true);
      expect(await sharp(file).metadata()).toMatchObject({ width: w, height: h });
    }
    for (const [labels, [w, h]] of [[TENDRIL, SIZES.tendril], [POTATO, SIZES.potato]] as const) {
      for (const l of labels) { expect(l.at[0]).toBeLessThan(w); expect(l.at[1]).toBeLessThan(h); }
    }
    for (const part of [...PLANT_PARTS, ...DYE_PARTS]) if (part.real) expect(fs.existsSync(`lessons/stem/public${part.real.image}`), part.id).toBe(true);
  });
  it('credits every photograph', () => {
    expect(content.credits.map((c) => c.id).sort()).toEqual(Object.keys(SIZES).sort());
  });
  it('gives each microscope view a magnification', () => {
    for (const s of SLIDES) expect(s.mag.length, s.id).toBeGreaterThan(1);
  });
});
