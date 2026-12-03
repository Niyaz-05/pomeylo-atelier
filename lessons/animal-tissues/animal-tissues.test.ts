import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLACES, SLIDES, TISSUES } from './content';
import crops from './crops.json' with { type: 'json' };
import { CASES, NEW_GAME, next, picture, tap } from './identify';
import { answer, JOBS, KINDS, nextJob, ORGANS, START, view } from './tissues';

describe('the body view', () => {
  it('has a body model with exactly the parts the view draws', () => {
    const glb = fs.readFileSync('lessons/animal-tissues/public/models/body.glb');
    const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] };
    expect(json.nodes.map((n) => n.name).sort()).toEqual([...ORGANS, 'skin'].sort());
  });
  it('offers all four tissues, each with a place that has a real photo', () => {
    expect(TISSUES.map((t) => t.id)).toEqual(KINDS);
    for (const kind of KINDS) expect(PLACES.some((p) => p.kind === kind && p.photo), kind).toBe(true);
  });
  it('shows the part its number stands on, for every place and its tissue', () => {
    for (const p of PLACES) {
      const close = view(p.kind, p.id), all = view(p.kind, null);
      if (p.on === 'skin') { expect(close.skin).toBe('solid'); continue; }
      expect(close.organs[p.on], p.id).toBeGreaterThan(0.5);
      expect(all.organs[p.on], p.id).toBeGreaterThan(0.5);
    }
    expect(() => view('nerve', 'nowhere')).toThrow();
  });
  it('shows the three muscles in three different places', () => {
    expect(PLACES.filter((p) => p.kind === 'muscle').map((p) => [p.id, p.on])).toEqual([['skeletal', 'muscles'], ['cardiac', 'heart'], ['smooth', 'stomach']]);
  });
  it('keeps muscle out of the nerve view and the brain out of the muscle view', () => {
    expect(view('muscle', null).organs.brain).toBe(0);
    expect(view('nerve', null).organs.muscles).toBe(0);
  });
  it('has photos with their point inside them', () => {
    for (const p of PLACES) if (p.photo) {
      expect(fs.existsSync(`lessons/animal-tissues/public${p.photo.image}`), p.photo.image).toBe(true);
      // The circle is filled by the photograph: no blank edge shows inside it.
      for (const i of [0, 1] as const) {
        expect(p.photo.at[i] - p.photo.span / 2, p.id).toBeGreaterThanOrEqual(0);
        expect(p.photo.at[i] + p.photo.span / 2, p.id).toBeLessThanOrEqual(p.photo.size[i]);
      }
    }
  });
});

describe('the job challenge', () => {
  it('asks about all four tissues', () => expect(new Set(JOBS.map((j) => j.answer)).size).toBe(4));
  it('counts only first-time answers', () => {
    let round = START;
    expect(nextJob(round)).toBe(round);
    round = answer(round, 'covering');
    expect(round.solved).toBe(false);
    expect(answer(round, 'covering')).toBe(round);
    round = answer(round, JOBS[0]!.answer);
    expect(round).toMatchObject({ solved: true, first: 0 });
    round = nextJob(round);
    for (let i = 1; i < JOBS.length; i++) round = nextJob(answer(round, JOBS[i]!.answer));
    expect(round).toMatchObject({ at: JOBS.length, first: JOBS.length - 1 });
  });
});

describe('naming mystery slides', () => {
  it('covers every kind of tissue and all three muscles', () => {
    expect(new Set(CASES.map((c) => c.kind))).toEqual(new Set(KINDS));
    expect(CASES.flatMap((c) => (c.muscle ? [c.muscle] : [])).sort()).toEqual(['cardiac', 'smooth', 'striated']);
    expect(CASES.every((c) => (c.kind === 'muscle') === !!c.muscle)).toBe(true);
  });
  it('has a picture for each, with the clue well inside it', () => {
    expect(crops.identify.map(([id]) => id).sort()).toEqual(CASES.map((c) => c.id).sort());
    for (const item of CASES) {
      const { image, size, clue } = picture(item);
      expect(fs.existsSync(`lessons/animal-tissues/public${image}`), image).toBe(true);
      for (const i of [0, 1] as const) {
        expect(clue.at[i], item.id).toBeGreaterThan(size[i] * 0.05);
        expect(clue.at[i], item.id).toBeLessThan(size[i] * 0.95);
      }
    }
  });
  it('cuts every crop from inside its photo', () => {
    for (const box of [...crops.compare, ...crops.identify]) {
      const [id, photo, left, top, width, height] = box as [string, string, number, number, number, number];
      expect(SLIDES.some((s) => s.id === photo), id).toBe(true);
      expect(left + width, id).toBeLessThanOrEqual(1920);
      expect(top + height, id).toBeLessThanOrEqual(1082);
    }
  });
  it('does not give the answer away in a file name', () => expect(CASES.every((c) => /^find-[a-z]$/.test(c.id))).toBe(true));
  it('asks the kind of muscle after muscle, and scores only clean answers', () => {
    let game = tap(NEW_GAME, 'muscle');
    expect(game.asking).toBe('muscle');
    game = tap(game, 'cardiac');
    expect(game).toMatchObject({ asking: 'muscle', slipped: true });
    game = tap(game, 'smooth');
    expect(game).toMatchObject({ asking: 'done', score: 0 });
    game = next(game);
    expect(game).toMatchObject({ at: 1, asking: 'kind', slipped: false });
    expect(tap(game, 'joining')).toMatchObject({ asking: 'done', score: 1 });
    expect(next(tap(NEW_GAME, 'nerve')).at).toBe(0);
  });
  it('can be finished with full marks', () => {
    let game = NEW_GAME;
    for (const item of CASES) {
      game = tap(game, item.kind);
      if (item.muscle) game = tap(game, item.muscle);
      game = next(game);
    }
    expect(game).toMatchObject({ at: CASES.length, score: CASES.length });
  });
});
