/**
 * Shapes and surfaces for teaching models built in code, so that they look like living material rather
 * than plastic toys: gently uneven forms, mottled colour, shading in the hollows, and a wet sheen
 * (through the same tissue material as the anatomy labs).
 */
import * as THREE from 'three';

/** Repeatable "random" numbers, so a model looks the same every time. */
export function dice(seed: number) {
  let s = (seed % 2147483646) + 1;
  return () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
}

const hash = (x: number, y: number, z: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smooth 3D noise, -1 to 1. */
export function noise(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const s = (t: number) => t * t * (3 - 2 * t);
  const fx = s(x - ix), fy = s(y - iy), fz = s(z - iz);
  const at = (dx: number, dy: number, dz: number) => hash(ix + dx, iy + dy, iz + dz);
  return mix(
    mix(mix(at(0, 0, 0), at(1, 0, 0), fx), mix(at(0, 1, 0), at(1, 1, 0), fx), fy),
    mix(mix(at(0, 0, 1), at(1, 0, 1), fx), mix(at(0, 1, 1), at(1, 1, 1), fx), fy), fz) * 2 - 1;
}

export interface Rough {
  /** How far the surface is pushed in and out. */
  amount?: number;
  /** How close together the bumps are. */
  scale?: number;
  /** Fineness of the colour mottling. */
  grain?: number;
  /** How strongly hollows are shaded, 0 to 1. */
  shade?: number;
  seed?: number;
}

/**
 * Pushes a surface in and out along its normals and writes the per-vertex `_tissue` data the tissue
 * material reads (shading in the hollows, mottling). The geometry is changed and returned.
 */
export function organic<T extends THREE.BufferGeometry>(geometry: T, { amount = 0.03, scale = 3, grain = 9, shade = 0.35, seed = 0 }: Rough = {}): T {
  geometry.computeVertexNormals();
  const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal');
  const data = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const bump = noise(x * scale + seed, y * scale, z * scale) * 0.7 + noise(x * scale * 2.7, y * scale * 2.7 + seed, z * scale * 2.7) * 0.3;
    p.setXYZ(i, x + n.getX(i) * bump * amount, y + n.getY(i) * bump * amount, z + n.getZ(i) * bump * amount);
    data[i * 4] = 1 - shade * Math.max(0, -bump);
    data[i * 4 + 1] = Math.min(1, Math.max(0, 0.5 + noise(x * grain, y * grain, z * grain + seed) * 0.75));
    data[i * 4 + 3] = 1;
  }
  geometry.setAttribute('_tissue', new THREE.BufferAttribute(data, 4));
  geometry.computeVertexNormals();
  return geometry;
}

/** A surface given as a function of two numbers from 0 to 1. */
export function sheet(at: (u: number, v: number) => THREE.Vector3, across = 60, up = 12) {
  const positions: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) {
    const p = at(i / across, j / up);
    positions.push(p.x, p.y, p.z); uvs.push(i / across, j / up);
  }
  for (let j = 0; j < up; j++) for (let i = 0; i < across; i++) {
    const a = j * (across + 1) + i, b = a + across + 1;
    index.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  return g;
}

export const tube = (points: [number, number, number][], radius: number, closed = false, segments = 120) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed), segments, radius, 14, closed);
