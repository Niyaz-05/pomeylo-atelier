import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BENT, GOALS, OFF, reach, say, step, STRAIGHT, type Goal } from './arm';
import { content, MODELS, QUIZ, SLIDES } from './content';
import { ELBOW, girth, lengthOf, lineAt, measure, turn, type Muscle } from './pose';

function glb(file: string) {
  const g = fs.readFileSync(`lessons/muscles/public/models/${file}`), n = g.readUInt32LE(12);
  const json = JSON.parse(g.subarray(20, 20 + n).toString());
  const bin = g.subarray(28 + n);
  const positions = (name: string) => {
    const node = json.nodes.find((x: { name: string }) => x.name === name);
    const a = json.accessors[json.meshes[node.mesh].primitives[0].attributes.POSITION], view = json.bufferViews[a.bufferView];
    const from = bin.byteOffset + view.byteOffset;
    return new Float32Array(bin.buffer.slice(from, from + a.count * 12));
  };
  return { names: json.nodes.map((x: { name: string }) => x.name) as string[], positions, bytes: g.length };
}

describe('the arm model', () => {
  const up = { biceps: true, triceps: false }, down = { biceps: false, triceps: true }, both = { biceps: true, triceps: true };
  it('moves only when one muscle pulls without the other, and stays in range', () => {
    expect(step(50, OFF, 1)).toBe(50);
    expect(step(50, both, 1)).toBe(50);
    expect(step(50, up, 0.5)).toBeGreaterThan(50);
    expect(step(50, down, 0.5)).toBeLessThan(50);
    expect(step(50, up, 99)).toBe(BENT);
    expect(step(50, down, 99)).toBe(STRAIGHT);
    expect(say(60, OFF)).toContain('neither');
  });
  it('checks the three challenges honestly', () => {
    let done: Goal[] = reach([], STRAIGHT, OFF);
    expect(done).toEqual([]);
    done = reach(done, BENT, up);
    done = reach(done, STRAIGHT, down);
    expect(done).toEqual(['bend', 'straight']);
    expect(reach(done, 80, up)).toEqual(done);
    expect(reach(done, 80, both)).toHaveLength(GOALS.length);
  });
  const arm = glb('arm.glb');
  const shape = (m: Muscle) => measure(arm.positions(m));
  it('shortens and thickens the biceps while it stretches the triceps, all the way', () => {
    const biceps = shape('biceps'), triceps = shape('triceps');
    for (let a = 15; a <= BENT; a += 15) {
      expect(lengthOf(lineAt('biceps', biceps, a))).toBeLessThan(lengthOf(lineAt('biceps', biceps, a - 15)));
      expect(lengthOf(lineAt('triceps', triceps, a))).toBeGreaterThan(lengthOf(lineAt('triceps', triceps, a - 15)));
    }
    expect(girth('biceps', biceps, BENT)).toBeGreaterThan(1.05);
    expect(girth('triceps', triceps, BENT)).toBeLessThan(1);
  });
  it('keeps both muscles joined: tops stay put, the biceps end goes with the forearm', () => {
    for (const m of ['biceps', 'triceps'] as const) expect(lineAt(m, shape(m), BENT)[0]![1]).toBeCloseTo(shape(m).line[0]![1], 3);
    const end = shape('biceps').line.at(-1)!;
    expect(lineAt('biceps', shape('biceps'), 90).at(-1)![1]).toBeCloseTo(turn(end, 90)[1], 3);
    expect(turn(ELBOW, 90)).toEqual(ELBOW);
    // Bending brings the hand forwards.
    expect(turn([0.2, 0, -0.03], 90)[2]).toBeGreaterThan(0.2);
  });
});

describe('the lesson', () => {
  const body = glb('body.glb');
  it('gives every model node to a part in the front and back views, in a small download', () => {
    for (const key of ['front', 'back']) {
      const named = MODELS[key]!.parts.flatMap((p) => p.nodes);
      expect(body.names.filter((n) => n !== 'diaphragm').sort()).toEqual([...named].sort());
    }
    expect(body.names).toContain('diaphragm');
    expect(MODELS.inside!.parts.map((p) => p.id)).toEqual(['diaphragm', 'bones']);
    expect(body.bytes + glb('arm.glb').bytes).toBeLessThan(8_000_000);
  });
  it('has pictures and credits, and labels inside their pictures', () => {
    for (const s of SLIDES) {
      expect(fs.existsSync(`lessons/muscles/public${s.image}`), s.image).toBe(true);
      for (const l of s.labels) expect(l.at[0] < s.size[0] && l.at[1] < s.size[1], l.name).toBe(true);
      expect(content.credits.map((c) => c.id)).toContain(s.id);
    }
  });
  it('asks 8 questions with answers in at least three places', () => {
    expect(QUIZ).toHaveLength(8);
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
    for (const q of QUIZ) {
      expect(q.options[q.answer]).toBeTruthy();
      expect(content.pages.map((p) => p.id)).toContain(q.page);
    }
    expect(new Set(QUIZ.map((q) => q.q)).size).toBe(8);
  });
});
