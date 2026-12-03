import { describe, expect, it } from 'vitest';
import { ARC, content, NEURON, SLICE } from './content';
import { angleAt, bend, PULLED, REACH, TIP } from './pose';
import { CUTS, END, outcome, reach, say, signal, TIMES } from './reflex';

describe('the reflex model', () => {
  it('pulls and feels when nothing is blocked', () => {
    expect(outcome('none')).toEqual({ reachesCord: true, pulls: true, feels: true });
  });
  it('loses what lies beyond the blocked place', () => {
    expect(outcome('sensory')).toMatchObject({ pulls: false, feels: false });
    expect(outcome('motor')).toMatchObject({ pulls: false, feels: true });
    expect(outcome('up')).toMatchObject({ pulls: true, feels: false });
  });
  it('moves the arm before the message has reached the brain', () => {
    expect(TIMES.pull[0]).toBeLessThan(TIMES.up[1]);
    const s = signal(TIMES.pull[1], 'none');
    expect(s.pull).toBe(1); expect(s.felt).toBe(false);
    expect(signal(END, 'none')).toMatchObject({ pull: 1, felt: true });
  });
  it('starts still and stops a blocked message half way', () => {
    for (const { id } of CUTS) expect(signal(0, id)).toEqual({ sensory: 0, motor: 0, up: 0, pull: 0, felt: false });
    expect(signal(END, 'sensory')).toMatchObject({ sensory: 0.5, motor: 0, up: 0, pull: 0, felt: false });
    expect(signal(END, 'motor')).toMatchObject({ motor: 0.5, pull: 0, felt: true });
    expect(signal(END, 'up')).toMatchObject({ up: 0.5, pull: 1, felt: false });
  });
  it('says what happened in words for every case', () => {
    const last = CUTS.map(({ id }) => say(END, id));
    expect(new Set(last).size).toBe(4);
  });
  it('gives each challenge only for its own result, and the first only after a guess', () => {
    expect(reach([], 'none', null)).toEqual([]);
    expect(reach([], 'none', 0)).toEqual(['order']);
    expect(reach([], 'up', null)).toEqual(['numb']);
    expect(reach([], 'motor', null)).toEqual(['stuck']);
    expect(reach([], 'sensory', 1)).toEqual([]);
    expect(reach(['numb'], 'up', null)).toEqual(['numb']);
  });
});

describe('the bending arm', () => {
  it('lifts the finger forward and up as the elbow bends', () => {
    const a = bend(TIP, REACH), b = bend(TIP, PULLED);
    expect(a[2]).toBeGreaterThan(TIP[2]);
    expect(b[1]).toBeGreaterThan(a[1] + 0.1);
    expect(angleAt(0)).toBe(REACH); expect(angleAt(1)).toBeCloseTo(PULLED);
  });
  it('leaves the trunk and the upper arm where they are', () => {
    expect(bend([0.1, 1.0, 0.05], PULLED)).toEqual([0.1, 1.0, 0.05]);
    expect(bend([0.19, 1.3, -0.03], PULLED)[1]).toBeCloseTo(1.3);
  });
});

describe('the words', () => {
  const syllabus = ['dendrite', 'cell body', 'axon', 'synapse', 'impulse', 'receptor', 'reflex arc', 'neuron'];
  it('uses every word the syllabus asks for', () => {
    const all = JSON.stringify([content, NEURON, ARC, SLICE]).toLowerCase();
    for (const word of [...syllabus, 'reflex']) expect(all, word).toContain(word);
  });
  it('marks the three neuron names as beyond the book', () => {
    for (const id of ['sensory', 'relay', 'motor']) expect(SLICE.find((p) => p.id === id)!.beyond).toBe(true);
    expect(NEURON.find((p) => p.id === 'myelin')!.beyond).toBe(true);
  });
});
