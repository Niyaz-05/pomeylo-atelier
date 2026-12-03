import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { follow, ROUTE, squeeze, STAGES } from './pump';

describe('the route of the blood', () => {
  it('goes right side, lungs, left side, body', () => {
    expect(ROUTE).toEqual(['right-atrium', 'right-ventricle', 'lungs', 'left-atrium', 'left-ventricle', 'body']);
    expect(STAGES.map((s) => s.rich)).toEqual([false, false, false, true, true, true]);
  });
  it('looks at the heart for its four chambers, and at the lungs and body for theirs', () => {
    expect(STAGES.map((s) => s.focus)).toEqual(['heart', 'heart', 'lungs', 'heart', 'heart', 'body']);
  });
  it('has a body model with every part the view draws', () => {
    const glb = fs.readFileSync('lessons/heart/public/models/body.glb');
    const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] };
    expect(json.nodes.map((n) => n.name).sort()).toEqual(['airways', 'arteries', 'heart-wall', 'kidneys', 'left-atrium', 'left-ventricle', 'pulmonary-arteries', 'pulmonary-veins', 'right-atrium', 'right-ventricle', 'skin', 'veins']);
  });
  it('accepts the places only in order', () => {
    let done: string[] = [];
    expect(follow(done, 'lungs').right).toBe(false);
    for (const place of ROUTE) { const next = follow(done, place); expect(next.right).toBe(true); done = next.done; }
    expect(done).toEqual(ROUTE);
  });
  it('squeezes the atria before the ventricles', () => {
    expect(squeeze(0.11).atria).toBeGreaterThan(0.9);
    expect(squeeze(0.11).ventricles).toBe(0);
    expect(squeeze(0.41).ventricles).toBeGreaterThan(0.9);
    expect(squeeze(0.8)).toEqual({ atria: 0, ventricles: 0 });
  });
});
