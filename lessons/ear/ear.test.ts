import { describe, expect, it } from 'vitest';
import { content, MODELS, PAGES } from './content';
import { CHALLENGES, explain, heard, kind, ORDER, PITCHES, RANGE, STATIONS, type Setting } from './sound';

const ALL: Setting[] = PITCHES.flatMap((hz) => (['soft', 'loud'] as const).flatMap((loudness) => (['air', 'vacuum'] as const).map((medium) => ({ hz, loudness, medium }))));

describe('the path of sound model', () => {
  it('uses the human range of about 20 Hz to 20,000 Hz', () => {
    expect(RANGE).toEqual([20, 20_000]);
    expect([19, 20, 20_000, 20_001].map(kind)).toEqual(['infrasound', 'audible', 'audible', 'ultrasound']);
  });
  it('hears nothing in empty space or outside the range, and says why', () => {
    for (const s of ALL) {
      expect(heard(s)).toBe(s.medium === 'air' && s.hz >= 20 && s.hz <= 20_000);
      expect(explain(s)).toContain(s.medium === 'vacuum' ? 'Empty space' : kind(s.hz) === 'audible' ? 'Heard' : kind(s.hz));
    }
  });
  it('can complete every challenge', () => {
    for (const c of CHALLENGES) expect(ALL.some(c.met), c.id).toBe(true);
  });
  it('goes through the parts in order, each one in the 3D model', () => {
    expect(STATIONS.map((s) => s.id)).toEqual(['pinna', 'canal', 'eardrum', 'bones', 'cochlea', 'nerve']);
    for (const s of STATIONS) expect(MODELS.ear!.parts.map((p) => p.id)).toContain(s.id);
    expect(ORDER.options).toContain(ORDER.right);
  });
});

describe('the pages', () => {
  it('has four pages ending in the quiz, and at least three real pictures', () => {
    expect(PAGES.map((p) => p.id)).toEqual(['parts', 'path', 'microscope', 'quiz']);
    expect(content.slides!.length).toBeGreaterThanOrEqual(3);
  });
});
