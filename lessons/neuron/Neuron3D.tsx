/**
 * A nerve cell built in code as a soft medical render: a see-through cell body with its nucleus,
 * tapering branched dendrites, a long axon in its wrapping, end knobs, and the next cell across a gap.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { NEURON } from './content';
import { Flesh } from './flesh';
import { taper } from './taper';

type V = [number, number, number];
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const SOMA = v(-2.5, 0.15, 0);
const AXON = [v(-1.95, 0.05, 0), v(-1.2, -0.28, 0.05), v(-0.2, -0.12, 0.12), v(0.8, -0.34, 0), v(1.75, -0.18, -0.05)];
const END = v(1.75, -0.18, -0.05);
const KNOBS = [v(2.75, 0.55, 0.15), v(2.95, -0.05, -0.2), v(2.7, -0.75, 0.2), v(2.45, 0.2, 0.45)];
/** The knob that meets the next cell. */
const MEET = KNOBS[1]!;

/** Branches that split and thin, like a small tree. */
function tree(out: THREE.BufferGeometry[], d: () => number, from: THREE.Vector3, way: THREE.Vector3, length: number, thick: number, depth: number) {
  const side = v(d() - 0.5, d() - 0.5, (d() - 0.5) * 0.7).multiplyScalar(length * 0.55);
  const mid = from.clone().addScaledVector(way, length * 0.5).add(side);
  const end = from.clone().addScaledVector(way, length).addScaledVector(side, 0.35);
  out.push(taper([from, mid, end], (u) => thick * (1 - u * 0.42) * (1 + noise(u * 9, thick * 40, depth) * 0.12), 24, 10));
  // Small bumps (spines) along the branch.
  const curve = new THREE.CatmullRomCurve3([from, mid, end]);
  if (depth < 2) for (let i = 0; i < 12; i++) {
    const at = curve.getPoint(d()).add(v(d() - 0.5, d() - 0.5, d() - 0.5).normalize().multiplyScalar(thick * 0.8));
    const bump = new THREE.SphereGeometry(thick * (0.22 + d() * 0.18), 6, 5);
    bump.translate(at.x, at.y, at.z);
    out.push(bump);
  }
  if (!depth) return;
  for (const turn of [-1, 1]) {
    const next = way.clone().applyAxisAngle(v(0, 0, 1), turn * (0.35 + d() * 0.4)).applyAxisAngle(v(0, 1, 0), (d() - 0.5) * 0.8).normalize();
    tree(out, d, end, next, length * (0.7 + d() * 0.2), thick * 0.58, depth - 1);
  }
}

const join = (list: THREE.BufferGeometry[]) => organic(mergeGeometries(list)!, { amount: 0.008, scale: 7, grain: 12 });

function shapes() {
  const d = dice(11), dendrites: THREE.BufferGeometry[] = [];
  for (const [angle, z, len] of [[1.55, 0.1, 0.72], [2.35, -0.25, 0.78], [3.14, 0.2, 0.7], [-2.3, -0.1, 0.78], [-1.5, 0.25, 0.66], [0.75, -0.35, 0.6]] as const) {
    const way = v(Math.cos(angle), Math.sin(angle), z).normalize();
    tree(dendrites, d, SOMA.clone().addScaledVector(way, 0.42), way, len, 0.14, 2);
  }
  // The cell body swells out towards the roots of its branches.
  const soma = new THREE.SphereGeometry(0.6, 96, 72);
  const p = soma.getAttribute('position'), q = new THREE.Vector3();
  const roots = [1.55, 2.35, 3.14, -2.3, -1.5, 0.75, -0.18].map((a) => v(Math.cos(a), Math.sin(a), 0));
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i).normalize();
    const pull = roots.reduce((s, r) => s + Math.max(0, q.dot(r)) ** 14, 0);
    const radius = 0.5 + pull * 0.2;
    p.setXYZ(i, SOMA.x + q.x * radius, SOMA.y + q.y * radius, SOMA.z + q.z * radius * 0.82);
  }
  organic(soma, { amount: 0.025, scale: 4, grain: 8 });

  const curve = new THREE.CatmullRomCurve3(AXON);
  const axon = organic(taper(AXON, (u) => 0.075 + 0.12 * Math.max(0, 1 - u * 9) ** 2, 160, 14), { amount: 0.005, scale: 8, grain: 14 });
  const sheath: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 6; k++) {
    const a = 0.11 + k * 0.147, b = a + 0.128;
    const pts = Array.from({ length: 7 }, (_, i) => curve.getPointAt(a + ((b - a) * i) / 6));
    sheath.push(taper(pts, (u) => 0.08 + 0.115 * Math.min(1, Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, u))) * 2.4) ** 0.5, 40, 22));
  }
  const ends: THREE.BufferGeometry[] = [];
  for (const [i, k] of KNOBS.entries()) {
    const mid = END.clone().lerp(k, 0.55).add(v(0.05, (i - 1.5) * -0.05, 0.08));
    ends.push(taper([END, mid, k], (u) => 0.062 - 0.035 * u, 30, 10));
    const knob = new THREE.SphereGeometry(0.115, 24, 18);
    knob.scale(1.15, 1, 1);
    knob.translate(k.x, k.y, k.z);
    ends.push(knob);
  }
  // The next cell's dendrite, close to one knob but not touching it.
  const gap = MEET.clone().add(v(0.29, 0, 0));
  const next: THREE.BufferGeometry[] = [];
  const e = dice(29);
  next.push(taper([gap.clone().add(v(0.03, 0.2, 0)), gap, gap.clone().add(v(0.03, -0.2, 0))], () => 0.09, 24, 14));
  tree(next, e, gap.clone().add(v(0.03, 0.18, 0)), v(0.55, 0.83, 0), 0.4, 0.07, 1);
  tree(next, e, gap.clone().add(v(0.03, -0.18, 0)), v(0.5, -0.86, 0), 0.45, 0.075, 1);
  const chemicals = Array.from({ length: 26 }, () => {
    const g = new THREE.SphereGeometry(0.015, 6, 5);
    g.translate(MEET.x + 0.14 + e() * 0.06, MEET.y + (e() - 0.5) * 0.2, MEET.z + (e() - 0.5) * 0.2);
    return g;
  });
  const nucleus = organic(new THREE.SphereGeometry(0.23, 48, 36), { amount: 0.012, scale: 8, grain: 14 });
  nucleus.translate(SOMA.x, SOMA.y, SOMA.z);
  const nucleolus = new THREE.SphereGeometry(0.075, 20, 16);
  nucleolus.translate(SOMA.x + 0.04, SOMA.y + 0.02, SOMA.z + 0.2);
  const grains = Array.from({ length: 140 }, () => {
    const at = v(e() - 0.5, e() - 0.5, e() - 0.5).normalize().multiplyScalar(0.27 + e() * 0.16);
    const g = new THREE.SphereGeometry(0.012 + e() * 0.018, 6, 5);
    g.translate(SOMA.x + at.x, SOMA.y + at.y, SOMA.z + at.z * 0.8);
    return g;
  });
  return { dendrites: join(dendrites), soma, axon, sheath: join(sheath), ends: join(ends), next: join(next), chemicals: mergeGeometries(chemicals)!, nucleus, nucleolus, grains: mergeGeometries(grains)! };
}

const LOOK = {
  cell: { color: '#d8a1a8', roughness: 0.4, clearcoat: 0.6, sheen: 0.4, sheenColor: '#ffe0dc', rim: 0.45, rimColor: '#ffc0c4' },
  nucleus: { color: '#7a559f', roughness: 0.36, clearcoat: 0.65, rim: 0.35, rimColor: '#c9a4ff', mottle: 0.5 },
  nucleolus: { color: '#4a2a68', roughness: 0.4, clearcoat: 0.6 },
  grain: { color: '#9a5f74', roughness: 0.5, clearcoat: 0.3 },
  axon: { color: '#e0b19c', roughness: 0.4, clearcoat: 0.55, rim: 0.35, rimColor: '#ffd8c4' },
  myelin: { color: '#e8d9b4', roughness: 0.34, clearcoat: 0.75, sheen: 0.5, sheenColor: '#fff6d8', rim: 0.35, rimColor: '#fff2c8', mottle: 0.3 },
  next: { color: '#8fa9bd', roughness: 0.42, clearcoat: 0.6, rim: 0.4, rimColor: '#cfe8ff' },
  chemical: { color: '#ffd24a', roughness: 0.3, clearcoat: 0.6, rim: 0.4 },
} satisfies Record<string, TissueLook>;

function Cell({ t }: { t: Tools }) {
  const s = useMemo(shapes, []);
  return (
    <group>
      <Flesh t={t} id="dendrite" shape={s.dendrites} look={LOOK.cell} />
      <Flesh t={t} id="nucleus" shape={s.nucleus} look={LOOK.nucleus} />
      <Flesh t={t} id="nucleus" shape={s.nucleolus} look={LOOK.nucleolus} />
      <Flesh t={t} id="body" shape={s.grains} look={LOOK.grain} />
      <Flesh t={t} id="body" shape={s.soma} look={LOOK.cell} opacity={0.5} order={2} />
      <Flesh t={t} id="axon" shape={s.axon} look={LOOK.axon} />
      <Flesh t={t} id="myelin" shape={s.sheath} look={LOOK.myelin} />
      <Flesh t={t} id="endings" shape={s.ends} look={LOOK.cell} />
      <Flesh t={t} shape={s.next} look={LOOK.next} />
      <Flesh t={t} id="synapse" shape={s.chemicals} look={LOOK.chemical} />
    </group>
  );
}

const SHIFT: V = [0.1, -0.1, 0];
/** Where the numbers float: on the model, moved with it. */
const ANCHORS = Object.fromEntries(Object.entries({
  dendrite: [-3.25, 1.15, 0.1], body: [-2.55, -0.28, 0.5], nucleus: [-2.45, 0.32, 0.5], axon: [-1.62, -0.14, 0.15],
  myelin: [0.35, -0.02, 0.32], endings: [2.3, 0.45, 0.2], synapse: [MEET.x + 0.18, MEET.y - 0.02, MEET.z + 0.15],
} as Record<string, V>).map(([k, [x, y, z]]) => [k, [x + SHIFT[0], y + SHIFT[1], z + SHIFT[2]] as V]));

export function Neuron3D({ chosen, onChoose }: { chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio parts={NEURON} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0.08, 0.1, 1]} radius={3.45} label="A model of a nerve cell and the start of the next one.">
      {(t) => <group position={SHIFT}><Cell t={t} /></group>}
    </CodeStage>
  );
}
