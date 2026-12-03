import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content } from './content';
import { follow, foodAt, FOODS, MIXED, ORDER, PLACES, QUESTIONS, STATIONS } from './digestion';
import path from './route.json';

const at = (id: string) => STATIONS.findIndex((s) => s.id === id);

describe('follow the food', () => {
  it('goes from the mouth to the rectum in the order of the food path', () => {
    expect(STATIONS.map((s) => s.id)).toEqual(['mouth', 'foodpipe', 'stomach', 'small', 'villi', 'large', 'rectum']);
  });

  it('starts starch in the mouth, protein in the stomach and fat in the small intestine', () => {
    expect(foodAt('starch', at('mouth')).stage).toBe('part');
    expect(foodAt('protein', at('foodpipe')).stage).toBe('whole');
    expect(foodAt('protein', at('stomach')).stage).toBe('part');
    expect(foodAt('fat', at('stomach')).stage).toBe('whole');
    expect(foodAt('fat', at('small')).news).toMatch(/Bile.*Lipase.*glycerol/);
  });

  it('finishes every food in the small intestine, takes it in at the villi and never goes backwards', () => {
    const rank = { whole: 0, part: 1, done: 2, blood: 3 };
    for (const food of FOODS) {
      expect(foodAt(food.id, at('small')).stage).toBe('done');
      expect(foodAt(food.id, at('villi')).stage).toBe('blood');
      const ranks = STATIONS.map((_, i) => rank[foodAt(food.id, i).stage]);
      expect(ranks).toEqual([...ranks].sort());
      STATIONS.forEach((_, i) => expect(foodAt(food.id, i).news.length).toBeGreaterThan(10));
    }
    expect(foodAt('starch', at('small')).short).toBe('glucose');
    expect(foodAt('protein', at('small')).short).toBe('amino acids');
  });

  it('accepts the places only in order', () => {
    expect(follow([], 'stomach')).toEqual({ done: [], right: false });
    let done: string[] = [];
    for (const id of ORDER) { const next = follow(done, id); expect(next.right).toBe(true); done = next.done; }
    expect(done).toEqual(ORDER);
    expect([...MIXED].sort()).toEqual([...ORDER].sort());
    expect(MIXED).not.toEqual(ORDER);
  });

  it('asks questions whose answers are among the places', () => {
    const ids = PLACES.map((p) => p.id as string);
    QUESTIONS.forEach((q) => { expect(ids).toContain(q.answer); expect(q.why.length).toBeGreaterThan(10); });
    expect(new Set(QUESTIONS.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
  });
});

describe('the route through the body model', () => {
  const stops = STATIONS.map((s) => path.stops[s.id]);
  it('has a stop for every station, in order along it', () => {
    stops.forEach((n) => { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(path.route.length); });
    expect(stops).toEqual([...stops].sort((a, b) => a - b));
    expect(new Set(stops).size).toBe(stops.length);
  });
  it('runs from the mouth down to the rectum without big jumps', () => {
    expect(path.route[0]![1]!).toBeGreaterThan(1.5);
    expect(path.route.at(-1)![1]!).toBeLessThan(0.9);
    path.route.slice(1).forEach((p, i) => expect(Math.hypot(...p.map((c, k) => c - path.route[i]![k]!)), `step ${i}`).toBeLessThan(0.065));
  });
  it('matches parts that are really in the body file', () => {
    const glb = fs.readFileSync('lessons/digestion/public/models/body.glb');
    const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] };
    const names = json.nodes.map((n) => n.name);
    for (const name of ['skin', 'teeth-upper', 'teeth-lower', 'salivary-glands', 'oesophagus', 'stomach', 'liver', 'gallbladder', 'pancreas', 'duodenum', 'small-intestine', 'large-intestine', 'rectum']) expect(names).toContain(name);
  });
});

describe('the words', () => {
  it('uses the terms a student must learn', () => {
    const words = JSON.stringify([content.models, content.slides, content.compare, content.quiz, STATIONS, FOODS.map((f) => STATIONS.map((_, i) => foodAt(f.id, i)))]).toLowerCase();
    for (const term of ['alimentary canal', 'enzyme', 'salivary amylase', 'peristalsis', 'pepsin', 'bile', 'pancreatic juice', 'trypsin', 'lipase', 'villi', 'egestion', 'rumination', 'gizzard', 'vacuole']) expect(words, term).toContain(term);
  });
  it('tags the gall bladder and appendix as beyond the book', () => {
    const parts = content.models!.organs!.parts;
    expect(parts.filter((p) => p.beyond).map((p) => p.id).sort()).toEqual(['appendix', 'gallbladder']);
  });
});
