import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import fit from './body-fit.json';
import { CHOICES, HINT, isChoice, JOBS, next, pick, regionOf, regionsOf, START, type Choice, type Region } from './brain';
import { content, SLIDES } from './content';
import { section } from './section';
import { BODY_NODES, BRAIN_VIEWS, JOB_VIEW, NERVE_VIEWS, PART_NAMES, type View } from './views';

const nodes = (file: string) => {
  const glb = fs.readFileSync(`lessons/brain/public/models/${file}`);
  return (JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] }).nodes.map((n) => n.name);
};
const VIEWS: View[] = [...BRAIN_VIEWS, ...NERVE_VIEWS, JOB_VIEW];

describe('the brain model', () => {
  const names = nodes('brain.glb');
  const of = (r: Region) => names.filter((n) => regionOf(n) === r);
  it('sorts every structure into a region, and leaves out only blood vessels', () => {
    for (const n of names) expect(regionOf(n) === null, n).toBe(/arter/.test(n));
  });
  it('puts the main structures where they belong', () => {
    expect(of('mid')).toContain('midbrain');
    expect(of('pons')).toEqual(['pons']);
    expect(of('medulla')).toEqual(['medulla-oblongata', 'central-canal']);
    expect(of('hunger')).toEqual(['hypothalamus']);
    for (const n of ['left-cerebellar-hemisphere', 'right-cerebellar-hemisphere', 'vermis']) expect(of('cerebellum')).toContain(n);
    for (const n of ['left-precentral-gyrus', 'right-occipital-pole', 'corpus-callosum', 'left-thalamus', 'right-olfactory-bulb']) expect(of('fore')).toContain(n);
  });
  it('keeps the hunger part inside the fore-brain unless it is shown by itself, and builds the hind-brain', () => {
    expect(regionsOf('fore', false)).toEqual(['fore', 'hunger']);
    expect(regionsOf('fore', true)).toEqual(['fore']);
    expect(regionsOf('hind', false)).toEqual(['pons', 'cerebellum', 'medulla']);
  });
});

describe('the 3D views', () => {
  it('only use body parts that are in the body file', () => {
    const body = nodes('body.glb');
    for (const list of Object.values(BODY_NODES)) for (const n of list!) expect(body).toContain(n);
    for (const n of ['skin', 'bones']) expect(body).toContain(n);
  });
  it('name each part once, with words, and every named part has something to draw', () => {
    for (const view of VIEWS) {
      const ids = view.parts.map((p) => p.id);
      expect(new Set(ids).size, view.id).toBe(ids.length);
      const apart = [...ids, ...(view.also ?? [])].includes('hunger');
      for (const p of view.parts) {
        expect(p.text.length).toBeGreaterThan(20);
        expect(PART_NAMES[p.id]).toBeTruthy();
        expect(!!BODY_NODES[p.id] || regionsOf(p.id, apart).length > 0, `${view.id}/${p.id}`).toBe(true);
        if (p.real) {
          expect(fs.existsSync(`lessons/brain/public${p.real.image}`)).toBe(true);
          expect(p.real.at[0]).toBeLessThan(p.real.size[0]);
          expect(p.real.at[1]).toBeLessThan(p.real.size[1]);
          expect(p.real.span).toBeGreaterThan(0);
        }
      }
      for (const g of view.ghost ?? []) expect([...ids, ...(view.also ?? [])], `${view.id} ghost ${g}`).toContain(g);
    }
  });
  it('shows the three regions of the book', () => {
    expect(BRAIN_VIEWS.find((v) => v.id === 'three')!.parts.map((p) => p.id)).toEqual(['fore', 'mid', 'hind']);
  });
  it('keeps central and peripheral parts apart', () => {
    expect(NERVE_VIEWS[0]!.parts.map((p) => p.id)).toEqual(['brain', 'cord']);
    expect(NERVE_VIEWS[1]!.parts.map((p) => p.id)).toEqual(['brain-nerves', 'cord-nerves']);
  });
  it('puts the brain inside the body at about its own size', () => {
    const m = fit.brain;
    for (const scale of [m[0]!, m[5]!, m[10]!]) { expect(scale).toBeGreaterThan(0.85); expect(scale).toBeLessThan(1.15); }
    expect(m[13]).toBeGreaterThan(1.55);
    expect(m[13]).toBeLessThan(1.7);
    expect(fit.rmsMm).toBeLessThan(10);
    expect(fit.cordTop[1]! - fit.cordEnd[1]!).toBeGreaterThan(0.35);
  });
});

describe('which part does the job', () => {
  const wrongFor = (answer: Choice) => CHOICES.find((c) => c !== answer)!;
  it('follows the book', () => {
    const answer = (id: string) => JOBS.find((j) => j.id === id)!.answer;
    for (const id of ['sum', 'kick', 'bell', 'kite']) expect(answer(id)).toBe('fore');
    for (const id of ['balance', 'needle']) expect(answer(id)).toBe('cerebellum');
    for (const id of ['saliva', 'pressure', 'sick']) expect(answer(id)).toBe('medulla');
    expect(answer('full')).toBe('hunger');
  });
  it('can be answered on the picture: every choice is a numbered part', () => {
    expect(JOB_VIEW.parts.map((p) => p.id)).toEqual([...CHOICES]);
    for (const c of CHOICES) { expect(isChoice(c)).toBe(true); expect(HINT[c].length).toBeGreaterThan(20); }
    expect(isChoice('pons')).toBe(false);
  });
  it('counts only first tries, ignores repeats, and waits for a right answer', () => {
    const job = JOBS[0]!, wrong = wrongFor(job.answer);
    let g = pick(START, wrong);
    expect(g).toEqual({ at: 0, wrong: [wrong], solved: false, first: 0 });
    expect(pick(g, wrong)).toBe(g);
    expect(next(g)).toBe(g);
    g = pick(g, job.answer);
    expect(g).toMatchObject({ solved: true, first: 0 });
    expect(pick(g, wrong)).toBe(g);
    expect(next(g)).toEqual({ at: 1, wrong: [], solved: false, first: 0 });
  });
  it('can be played to the end with a full score', () => {
    let g = START;
    for (const job of JOBS) g = next(pick(g, job.answer));
    expect(g).toMatchObject({ at: JOBS.length, first: JOBS.length });
    expect(pick(g, 'fore')).toBe(g);
  });
});

describe('words', () => {
  it('leaves neurons and reflexes to their own lesson', () => {
    expect(JSON.stringify([content.quiz, JOBS])).not.toMatch(/reflex|synapse|dendrite|axon/i);
  });
  it('tags names the book does not use', () => {
    expect(SLIDES[0]!.labels.find((l) => l.text.includes('Purkinje'))!.beyond).toBe(true);
    expect(BRAIN_VIEWS.flatMap((v) => v.parts).find((p) => p.id === 'pons')!.beyond).toBe(true);
    expect(JSON.stringify([{ ...content, differences: undefined }, JOBS, VIEWS])).not.toMatch(/cerebrum|cerebrospinal|meninges|limbic/i);
    // The Differences page may name the cerebrum (Fig. 6.3 labels it, and board papers ask it), always beside "fore-brain".
    expect(JSON.stringify(content.differences)).not.toMatch(/cerebrospinal|meninges|limbic/i);
    for (const d of content.differences!) if (/cerebrum/i.test(d.ask)) expect(d.ask).toMatch(/fore-brain/i);
  });
});

describe('the cut face', () => {
  // A cube from -1 to 1.
  const p = [-1, -1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1];
  const i = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
  it('fills the whole outline, flat on the plane and facing it', () => {
    const out = section(p, i, 0.25);
    let area = 0;
    for (let k = 0; k < out.length; k += 9) {
      const f = (n: number) => out[k + n]!;
      expect([f(0), f(3), f(6)]).toEqual([0.25, 0.25, 0.25]);
      const x = (f(4) - f(1)) * (f(8) - f(2)) - (f(5) - f(2)) * (f(7) - f(1));
      expect(x).toBeGreaterThanOrEqual(0);
      area += x / 2;
    }
    expect(area).toBeCloseTo(4);
  });
  it('is empty where the plane misses', () => { expect(section(p, i, 2)).toEqual([]); });
});
