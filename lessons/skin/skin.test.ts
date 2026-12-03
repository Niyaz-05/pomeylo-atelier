import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CREDITS, PAGES, QUIZ, SLIDES, VIEWS } from './content';
import { CALM, met, respond, story, words } from './heat';

const here = import.meta.dirname;

describe('the heat model', () => {
  it('changes nothing on a comfortable day', () => {
    expect(respond(CALM)).toMatchObject({ vessels: 0, sweat: 0, bumps: 0 });
    expect(story(CALM)).toContain('Comfortable');
    expect(met(CALM)).toEqual([]);
  });
  it('widens vessels and makes sweat when hot or running', () => {
    for (const day of [{ ...CALM, air: 38 }, { ...CALM, running: true }]) {
      const r = respond(day);
      expect(r.vessels).toBeGreaterThan(0);
      expect(r.sweat).toBeGreaterThan(0);
      expect(r.bumps).toBe(0);
    }
  });
  it('narrows vessels and raises goosebumps when cold', () => {
    const r = respond({ ...CALM, air: 6 });
    expect(r.vessels).toBeLessThan(0);
    expect(r.sweat).toBe(0);
    expect(r.bumps).toBeGreaterThan(0);
  });
  it('reduces blood flow in a fright', () => {
    expect(words(respond({ ...CALM, fright: true })).blood).toBe('less than usual');
    expect(story({ ...CALM, fright: true })).toContain('adrenaline');
  });
  it('can meet every challenge, and the third not by cold alone', () => {
    expect(met({ ...CALM, air: 38 })).toEqual(['sweat']);
    expect(met({ ...CALM, air: 6 })).toEqual(['bumps']);
    expect(met({ ...CALM, fright: true })).toEqual(['pale']);
  });
  it('stays within range', () => {
    for (let air = 5; air <= 40; air++) for (const running of [false, true]) for (const fright of [false, true]) {
      const r = respond({ air, running, fright });
      for (const v of [r.vessels, r.sweat, r.bumps]) expect(Math.abs(v)).toBeLessThanOrEqual(1);
    }
  });
});

describe('the 3D block', () => {
  const glb = readFileSync(`${here}/public/models/skin-block.glb`);
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[]; scenes: unknown[] };
  const names = json.nodes.map((n) => n.name);
  it('holds only the skin block, not the whole body', () => {
    expect(json.scenes).toHaveLength(1);
    expect(names.join(' ')).not.toMatch(/body|pubic|scalp/);
  });
  it('has every mesh that a part names, once per view', () => {
    for (const view of VIEWS) {
      const used: string[] = [];
      for (const part of view.parts) for (const pattern of part.nodes) {
        const found = names.filter((n) => (pattern.endsWith('*') ? n.startsWith(pattern.slice(0, -1)) : n === pattern));
        expect(found.length, pattern).toBeGreaterThan(0);
        used.push(...found);
      }
      expect(new Set(used).size).toBe(used.length);
    }
  });
});

describe('the words and pictures', () => {
  it('has four pages ending in the quiz', () => {
    expect(PAGES.map((p) => p.id)).toEqual(['block', 'heat', 'microscope', 'quiz']);
  });
  it('asks 8 questions with answers in at least 3 places', () => {
    expect(QUIZ).toHaveLength(8);
    expect(new Set(QUIZ.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
    for (const q of QUIZ) {
      expect(q.options[q.answer]).toBeTruthy();
      expect(PAGES.map((p) => p.id)).toContain(q.page);
    }
  });
  it('uses only pictures that exist, with labels inside them and a credit for each', () => {
    for (const s of SLIDES) {
      expect(existsSync(`${here}/public${s.image}`)).toBe(true);
      expect(CREDITS.map((c) => c.id)).toContain(s.id);
      for (const l of s.labels) expect(l.at[0] < s.size[0] && l.at[1] < s.size[1]).toBe(true);
    }
  });
  it('teaches the words a student must learn', () => {
    const text = JSON.stringify([VIEWS, SLIDES, QUIZ]).toLowerCase();
    for (const word of ['epidermis', 'dermis', 'sweat gland', 'acne', 'pimple', 'pore']) expect(text, word).toContain(word);
  });
});
