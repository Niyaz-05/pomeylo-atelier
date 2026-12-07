/** Checks every lesson's words and pictures in the same way. */
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LessonContent } from '../../src/engine/types';

const lessons = import.meta.glob<{ content: LessonContent }>('../../lessons/*/content.ts', { eager: true });

describe.each(Object.entries(lessons).map(([file, module]) => [file.split('/').at(-2)!, module.content] as const))('%s', (name, content) => {
  const file = (url: string) => `lessons/${name}/public${url}`;
  const exists = (url: string) => expect(fs.existsSync(file(url)), url).toBe(true);
  const inside = (at: [number, number], size: [number, number], what: string) => {
    expect(at[0], what).toBeGreaterThanOrEqual(0); expect(at[0], what).toBeLessThanOrEqual(size[0]);
    expect(at[1], what).toBeGreaterThanOrEqual(0); expect(at[1], what).toBeLessThanOrEqual(size[1]);
  };
  const unique = (ids: string[]) => expect(new Set(ids).size, ids.join()).toBe(ids.length);
  const pages = content.pages.map((p) => p.id);

  it('has 4 to 6 pages ending with the quiz, each with a title and a goal', () => {
    unique(pages);
    expect(pages.length).toBeGreaterThanOrEqual(4);
    expect(pages.length).toBeLessThanOrEqual(6);
    expect(pages.at(-1)).toBe('quiz');
    content.pages.forEach((p) => { expect(p.title.length).toBeGreaterThan(3); expect(p.goal.length).toBeGreaterThan(10); });
    expect(fs.existsSync(`lessons/${name}/meta.json`)).toBe(true);
    for (const brand of ['/brand/logo-mark.png', '/brand/logo.png', '/brand/splash.js']) exists(brand);
  });

  it('has microscope pictures with every label on them', () => {
    for (const slide of content.slides ?? []) {
      exists(slide.image); unique(slide.labels.map((l) => l.id));
      expect(slide.note.length, slide.id).toBeGreaterThan(3);
      slide.labels.forEach((l) => inside(l.at, slide.size, `${slide.id}/${l.id}`));
    }
  });

  it('has comparisons with real files and marks inside them', () => {
    for (const view of content.compare ?? []) for (const side of [view.left, view.right]) {
      exists(side.image); if (side.close) exists(side.close.image);
      side.marks?.forEach((m) => {
        inside(m.at, side.size, `${view.id}/${m.name}`);
        if (side.crop) { expect(m.at[1]).toBeGreaterThan(side.crop[0]); expect(m.at[1]).toBeLessThan(side.crop[1]); }
      });
    }
  });

  it('has 3D models whose files and node names are real, each node in one part only', () => {
    for (const model of Object.values(content.models ?? {})) {
      exists(model.url); unique(model.parts.map((p) => p.id));
      const glb = fs.readFileSync(file(model.url));
      const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string; mesh?: number }[] };
      const nodes = json.nodes.map((n) => n.name);
      const owned = new Map<string, string>();
      for (const part of model.parts) {
        for (const pattern of part.nodes) {
          const found = nodes.filter((n) => (pattern.endsWith('*') ? n.startsWith(pattern.slice(0, -1)) : n === pattern));
          expect(found.length, `${part.id}: ${pattern}`).toBeGreaterThan(0);
          for (const n of found) { expect(owned.get(n) ?? part.id, n).toBe(part.id); owned.set(n, part.id); }
        }
        if (part.real) { exists(part.real.image); inside(part.real.at, part.real.size, part.id); }
      }
      const ids = model.parts.map((p) => p.id);
      for (const view of model.views) [...(view.ghost ?? []), ...(view.hide ?? [])].forEach((id) => expect(ids).toContain(id));
    }
  });

  it('has eight questions with four choices, answers in varied places and a page to revise', () => {
    expect(content.quiz).toHaveLength(8);
    unique(content.quiz.map((q) => q.q));
    content.quiz.forEach((q) => {
      expect(new Set(q.options).size, q.q).toBe(4); expect(q.options[q.answer], q.q).toBeTruthy();
      expect(q.why.length).toBeGreaterThan(10); expect(pages).toContain(q.page);
      exists(q.image); if (q.mark) inside(q.mark, q.size, q.q);
    });
    expect(new Set(content.quiz.map((q) => q.answer)).size).toBeGreaterThanOrEqual(3);
  });

  it('has differences that are answered side by side, with a source and no guessed years', () => {
    const all = content.differences ?? [];
    unique(all.map((d) => d.id));
    for (const d of all) {
      expect(d.points.length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.points.length, d.id).toBeLessThanOrEqual(5);
      unique(d.points.map((p) => p.what));
      // Short enough that an upright phone shows them without scrolling.
      expect(d.ask.length, d.id).toBeLessThanOrEqual(90);
      d.heads.forEach((h) => expect(h.length, h).toBeLessThanOrEqual(24));
      d.idea.forEach((i) => expect(i.length, i).toBeLessThanOrEqual(60));
      d.points.forEach((p) => [p.a, p.b].forEach((text) => expect(text.length, text).toBeLessThanOrEqual(60)));
      expect(d.remember.length, d.id).toBeGreaterThan(10);
      expect(d.remember.length, d.id).toBeLessThanOrEqual(140);
      expect(d.source.length, d.id).toBeGreaterThan(5);
      d.asked?.forEach((a) => { expect(a.year).toBeGreaterThan(2000); expect(a.paper.length).toBeGreaterThan(3); });
      d.sides?.forEach((side) => { exists(side.image); side.marks?.forEach((m) => inside(m.at, side.size, `${d.id}/${m.name}`)); });
    }
  });

  it('credits its sources with working-looking links', () => {
    expect(content.credits.length).toBeGreaterThan(0);
    unique(content.credits.map((c) => c.id));
    content.credits.forEach((c) => { expect(c.url.startsWith('https://'), c.id).toBe(true); expect(c.licence.length).toBeGreaterThan(1); });
  });
});
