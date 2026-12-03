import fs from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { allows, CHALLENGES, JOINTS, KINDS, MOTIONS, pose, type Tried } from './joints';

const glb = fs.readFileSync('lessons/skeleton/public/models/skeleton.glb');
const nodes = (JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString()) as { nodes: { name: string }[] }).nodes.map((n) => n.name);

describe('joints', () => {
  it('moves only real bones of the model', () => {
    for (const j of JOINTS) for (const name of j.moving) expect(nodes.some((n) => (name.endsWith('*') ? n.startsWith(name.slice(0, -1)) : n === name)), `${j.id}: ${name}`).toBe(true);
  });
  it('moves bones only in the directions the kind of joint allows', () => {
    for (const j of JOINTS) for (const m of MOTIONS) {
      const moved = pose(j.id, m.id, 1);
      expect(moved.size > 0, `${j.id} ${m.id}`).toBe(KINDS[j.kind].moves.includes(m.id));
      expect(allows(j.id, m.id)).toBe(moved.size > 0);
    }
  });
  it('has hinges with one direction, balls with three, a turning neck and a fixed skull', () => {
    const count = Object.fromEntries(JOINTS.map((j) => [j.id, KINDS[j.kind].moves.length]));
    expect(count).toEqual({ elbow: 1, knee: 1, shoulder: 3, hip: 3, neck: 1, skull: 0 });
  });
  const at = (m: THREE.Matrix4, x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(m);
  it('bends the elbow forwards and the knee backwards', () => {
    expect(at(pose('elbow', 'bend', 0.6).get('radius-right')!, -0.26, 0.02, 0).z).toBeGreaterThan(0.1);
    expect(at(pose('knee', 'bend', 0.6).get('tibia-right')!, -0.076, -0.8, -0.04).z).toBeLessThan(-0.2);
  });
  it('lifts arm and leg outwards, away from the body', () => {
    expect(at(pose('shoulder', 'side', 1).get('radius-right')!, -0.26, 0.02, 0).x).toBeLessThan(-0.5);
    expect(at(pose('hip', 'side', 1).get('tibia-right')!, -0.076, -0.8, -0.04).x).toBeLessThan(-0.3);
  });
  it('keeps the joint centre where it is', () => {
    const p = at(pose('shoulder', 'bend', 1).get('humerus-right')!, -0.161803, 0.532337, -0.033147);
    expect(p.distanceTo(new THREE.Vector3(-0.161803, 0.532337, -0.033147))).toBeLessThan(1e-6);
  });
  it('can have every challenge met', () => {
    const everything = JOINTS.flatMap((j) => MOTIONS.map((m) => `${j.id}:${m.id}` as Tried));
    expect(CHALLENGES.every((c) => c.met(everything))).toBe(true);
    expect(CHALLENGES.some((c) => c.met([]))).toBe(false);
  });
});
