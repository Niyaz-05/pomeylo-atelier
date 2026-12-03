import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AIR_LEFT, airInLungs, airwayShift, CROSSING, diaphragmShift, directionAt, directionOf, GASES, levelAt, lungShift, PACES, PREDICT, reach, ribShift, SAY, type Goal } from './breathing';
import { CREDITS, QUIZ, SLIDES } from './content';
import streams from './airstreams.json';

/** Positions and triangles of one node of chest.glb. */
function chest() {
  const glb = fs.readFileSync('lessons/lungs/public/models/chest.glb');
  const length = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + length).toString()) as {
    nodes: { name: string; mesh: number }[]; meshes: { primitives: { attributes: { POSITION: number }; indices: number }[] }[];
    accessors: { bufferView: number }[]; bufferViews: { byteOffset: number; byteLength: number }[];
  };
  const bin = glb.subarray(28 + length);
  const bytes = (i: number) => { const v = json.bufferViews[json.accessors[i]!.bufferView]!; return bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + v.byteLength) as ArrayBuffer; };
  const node = (name: string) => {
    const n = json.nodes.find((x) => x.name === name)!, p = json.meshes[n.mesh]!.primitives[0]!;
    return { pos: new Float32Array(bytes(p.attributes.POSITION)), idx: new Uint32Array(bytes(p.indices)) };
  };
  return { names: json.nodes.map((n) => n.name), node };
}
const moved = (pos: Float32Array, shift: typeof ribShift, level: number) => {
  const out = pos.slice();
  for (let i = 0; i < pos.length; i += 3) { const d = shift(pos[i]!, pos[i + 1]!, pos[i + 2]!, level); for (let k = 0; k < 3; k++) out[i + k] = out[i + k]! + d[k]!; }
  return out;
};
const volume = (p: Float32Array, idx: Uint32Array) => {
  let v = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t]! * 3, b = idx[t + 1]! * 3, c = idx[t + 2]! * 3;
    v += (p[a]! * (p[b + 1]! * p[c + 2]! - p[b + 2]! * p[c + 1]!) - p[a + 1]! * (p[b]! * p[c + 2]! - p[b + 2]! * p[c]!) + p[a + 2]! * (p[b]! * p[c + 1]! - p[b + 1]! * p[c]!)) / 6;
  }
  return Math.abs(v);
};
const mean = (p: Float32Array, k: number) => { let s = 0; for (let i = k; i < p.length; i += 3) s += p[i]!; return s / (p.length / 3); };
const height = (p: Float32Array) => { let lo = 9, hi = -9; for (let i = 1; i < p.length; i += 3) { lo = Math.min(lo, p[i]!); hi = Math.max(hi, p[i]!); } return hi - lo; };

describe('a breath', () => {
  it('goes in for the first half and out for the second', () => {
    for (const pace of ['rest', 'run'] as const) {
      const T = PACES[pace].period;
      expect(levelAt(pace, 0)).toBeCloseTo(PACES[pace].low);
      expect(levelAt(pace, T / 2)).toBeCloseTo(PACES[pace].high);
      expect(directionAt(pace, T * 0.25)).toBe('in');
      expect(directionAt(pace, T * 0.75)).toBe('out');
      expect(levelAt(pace, T * 0.3)).toBeGreaterThan(levelAt(pace, T * 0.2));
    }
  });
  it('is faster and deeper when running', () => {
    expect(PACES.run.period).toBeLessThan(PACES.rest.period);
    expect(PACES.run.high - PACES.run.low).toBeGreaterThan(PACES.rest.high - PACES.rest.low);
  });
  it('says what the syllabus says for each direction', () => {
    expect([directionOf(0.1), directionOf(-0.1), directionOf(0)]).toEqual(['in', 'out', 'still']);
    expect(SAY.in).toMatchObject({ ribs: 'move up and out', diaphragm: 'moves down', space: 'gets bigger', air: 'flows in' });
    expect(SAY.out).toMatchObject({ ribs: 'move down and in', diaphragm: 'moves up', space: 'gets smaller', air: 'flows out' });
  });
  it('never empties the lungs', () => {
    expect(airInLungs(0)).toBe(AIR_LEFT);
    expect(AIR_LEFT).toBeGreaterThan(0.1);
    expect(airInLungs(1)).toBe(1);
  });
  it('counts breathing right out only after a deep breath in', () => {
    let done: Goal[] = reach([], 0);
    expect(done).toEqual([]);
    for (const level of [1, 0.5, 0]) done = reach(done, level);
    expect(done).toEqual(['full', 'empty']);
    expect(PREDICT.options[PREDICT.answer]).toContain('bigger');
  });
  it('sends oxygen into the blood and carbon dioxide out, with more of it breathed out', () => {
    expect(CROSSING.map((c) => c.right)).toEqual(['air → blood', 'blood → air']);
    const [oxygen, carbon] = GASES;
    expect(oxygen.out.value).toBeLessThan(oxygen.in.value);
    expect(carbon.out.value).toBeGreaterThan(carbon.in.value);
  });
});

describe('the 3D chest', () => {
  const model = chest();
  it('has every part the view draws', () => {
    expect(model.names.sort()).toEqual(['airway-cartilage', 'airways', 'collar-bones', 'diaphragm', 'heart', 'left-lung', 'rib-cartilage', 'ribs', 'right-lung', 'skin', 'spine', 'sternum']);
  });
  it('moves the ribs and breastbone up, forward and outwards on breathing in', () => {
    const sternum = model.node('sternum').pos, up = moved(sternum, ribShift, 1);
    expect(mean(up, 1) - mean(sternum, 1)).toBeGreaterThan(0.01);
    expect(mean(up, 2) - mean(sternum, 2)).toBeGreaterThan(0.008);
    expect(ribShift(0.12, 1.28, 0.02, 1)[0]).toBeGreaterThan(0.005);
    expect(ribShift(-0.12, 1.28, 0.02, 1)[0]).toBeLessThan(-0.005);
    // Where the ribs join the backbone nothing moves.
    ribShift(0.01, 1.3, -0.07, 1).forEach((d) => expect(Math.abs(d)).toBeLessThan(0.001));
  });
  it('moves the top of the diaphragm down, which flattens it, and holds its lower edge', () => {
    expect(diaphragmShift(-0.06, 1.26, 0.03, 1)[1]).toBeLessThan(-0.025);
    expect(Math.abs(diaphragmShift(-0.05, 1.08, -0.05, 1)[1])).toBeLessThan(0.002);
    const rest = model.node('diaphragm').pos;
    expect(height(moved(rest, diaphragmShift, 1))).toBeLessThan(height(rest) - 0.015);
  });
  it('gives both lungs more room, step by step', () => {
    for (const name of ['right-lung', 'left-lung']) {
      const { pos, idx } = model.node(name);
      const sizes = [0, 0.25, 0.5, 0.75, 1].map((l) => volume(moved(pos, lungShift, l), idx));
      for (let i = 1; i < sizes.length; i++) expect(sizes[i]!, name).toBeGreaterThan(sizes[i - 1]!);
      expect(sizes[4]! / sizes[0]!, name).toBeGreaterThan(1.1);
    }
  });
  it('keeps the top of the windpipe still', () => {
    airwayShift(0, 1.45, 0.03, 1).forEach((d) => expect(Math.abs(d)).toBeLessThan(0.0005));
  });
  it('has an air path from above into each of twenty parts of the lungs', () => {
    expect(streams).toHaveLength(20);
    for (const path of streams) expect(path[0]![1]!).toBeGreaterThan(path.at(-1)![1]!);
  });
});

describe('the words', () => {
  it('has eight questions with answers in at least three places', () => {
    expect(QUIZ).toHaveLength(8);
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
  });
  it('credits every photograph and both models', () => {
    for (const s of SLIDES) expect(CREDITS.map((c) => c.id)).toContain(s.image.replace(/^\/img\/|\.webp$/g, ''));
    expect(CREDITS.map((c) => c.id)).toEqual(expect.arrayContaining(['model', 'chest', 'xray']));
  });
});
