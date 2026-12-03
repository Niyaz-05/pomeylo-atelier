/** Shapes and looks of the blood cells and the vessel, used by the 3D views. Built in code: a teaching model. */
import * as THREE from 'three';
import { dice, noise, organic, sheet } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';

/** A resting red cell of radius 1: thick rim, dimpled middle (outline measured by Evans and Fung). */
export function redCell(detail = 40) {
  const g = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.7)), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.min(1, Math.hypot(x, z));
    p.setY(i, Math.sign(y) * 0.55 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.207 + 2.003 * r * r - 1.123 * r ** 4));
  }
  return organic(g, { amount: 0.012, scale: 4, grain: 7, shade: 0.2 });
}

/** A white cell: a ball covered in small ruffles. */
export function whiteCell() {
  const g = new THREE.SphereGeometry(1, 96, 72), p = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ruffle = Math.max(0, noise(v.x * 7, v.y * 7, v.z * 7)) * 0.13 + noise(v.x * 15, v.y * 15, v.z * 15) * 0.025;
    v.multiplyScalar(1 + ruffle);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return organic(g, { amount: 0.015, scale: 3, grain: 8, shade: 0.5 });
}

/** A platelet: a small uneven flat piece with a few short points. */
export function platelet() {
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.getAttribute('position');
  const d = dice(9);
  const points = Array.from({ length: 5 }, () => new THREE.Vector3(d() - 0.5, (d() - 0.5) * 0.2, d() - 0.5).normalize());
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let out = 0;
    for (const s of points) out = Math.max(out, Math.exp(-v.distanceToSquared(s) / 0.06));
    v.multiplyScalar(1 + out * 0.55); v.y *= 0.45;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return organic(g, { amount: 0.09, scale: 2.6, grain: 6, shade: 0.4 });
}

export const LOOKS = {
  red: { color: '#b9161a', roughness: 0.36, clearcoat: 0.5, sheen: 0.35, sheenColor: '#ff9d8c', rim: 0.45, rimColor: '#ff4a38', mottle: 0.2, mottleTint: '#8e1f24' },
  white: { color: '#e4dbe0', roughness: 0.6, clearcoat: 0.25, sheen: 0.6, sheenColor: '#ffffff', rim: 0.4, rimColor: '#d9b8e8', mottle: 0.35, mottleTint: '#b49ac0', ao: 0.9 },
  platelet: { color: '#e8c9a0', roughness: 0.5, clearcoat: 0.5, rim: 0.4, rimColor: '#ffe6bd', mottle: 0.35, mottleTint: '#b98a74' },
  lining: { color: '#a8464a', roughness: 0.4, clearcoat: 0.65, sheen: 0.35, sheenColor: '#ffc0b8', rim: 0.18, rimColor: '#ff8a70', mottle: 0.4, mottleTint: '#6e222c' },
  muscle: { color: '#b5545a', roughness: 0.55, clearcoat: 0.3, mottle: 0.5, mottleTint: '#e0a098', ao: 0.9 },
  coat: { color: '#d9ab8e', roughness: 0.65, clearcoat: 0.2, sheen: 0.5, mottle: 0.5, mottleTint: '#b0705f', ao: 0.9 },
} satisfies Record<string, TissueLook>;

/* ---------------- the vessel, cut open towards the viewer ---------------- */
export const INNER = 1.5, OUTER = 1.92, LENGTH = 7.2;
/** Half of the opening, as an angle from the front (z) towards the top (y). */
export const OPEN = 1.22;
export interface Gap { half: number; from: number; to: number }
const at = (x: number, r: number, a: number) => new THREE.Vector3(x, Math.sin(a) * r, Math.cos(a) * r);

/** Leaves out the triangles whose middle lies in the gap. */
function pierce(g: THREE.BufferGeometry, gap: Gap) {
  const p = g.getAttribute('position'), index = g.getIndex()!.array, keep: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    let x = 0, y = 0, z = 0;
    for (let k = 0; k < 3; k++) { const i = index[t + k]!; x += p.getX(i) / 3; y += p.getY(i) / 3; z += p.getZ(i) / 3; }
    let a = Math.atan2(y, z); if (a < 0) a += Math.PI * 2;
    const jag = noise(x * 5, y * 5, z * 5) * 0.12;
    if (Math.abs(x) < gap.half + jag && a > gap.from + jag && a < gap.to + jag) continue;
    keep.push(index[t]!, index[t + 1]!, index[t + 2]!);
  }
  g.setIndex(keep);
  return g;
}

/** Lining, outer coat and the cut faces (lining, muscle and coat bands) of a vessel lying along x. */
export function vesselShapes(gap?: Gap) {
  const around = 2 * Math.PI - 2 * OPEN;
  const shell = (r: number, folds: number, seed: number, rough: number) => {
    const g = sheet((u, v) => {
      const x = (u - 0.5) * LENGTH, a = OPEN + v * around;
      return at(x, r + Math.sin(a * 22 + noise(x, a * 2, seed) * 3) * folds, a);
    }, 220, 130);
    return organic(gap ? pierce(g, gap) : g, { amount: rough, scale: 2.4, grain: 6, shade: 0.35, seed });
  };
  /** A flat strip between two radii, along one long cut edge or round one end. */
  const long = (r0: number, r1: number, a: number) => {
    const g = sheet((u, v) => at((u - 0.5) * LENGTH, r0 + (r1 - r0) * v, a), 200, 6);
    return organic(gap && a === OPEN ? pierce(g, { ...gap, from: a - 0.1 }) : g, { amount: 0.012, scale: 7, grain: 12, shade: 0.5 });
  };
  const end = (r0: number, r1: number, x: number) => organic(sheet((u, v) => at(x, r0 + (r1 - r0) * v, OPEN + u * around), 120, 6), { amount: 0.012, scale: 7, grain: 12, shade: 0.5 });
  const bands: [number, number][] = [[INNER, INNER + 0.07], [INNER + 0.07, OUTER - 0.15], [OUTER - 0.15, OUTER]];
  const faces = bands.map(([a, b]) => [long(a, b, OPEN), long(a, b, OPEN + around), end(a, b, -LENGTH / 2), end(a, b, LENGTH / 2)]);
  return { inner: shell(INNER, 0.022, 1, 0.025), outer: shell(OUTER, 0, 5, 0.07), faces };
}
