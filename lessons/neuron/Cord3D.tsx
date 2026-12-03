/**
 * A slice of spinal cord built in code: white matter, butterfly-shaped grey matter, and the three nerve cells
 * of a reflex arc joined across small gaps, with a branch going up.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { SLICE } from './content';
import { Flesh } from './flesh';
import { taper } from './taper';

type V = [number, number, number];
const v = (p: V) => new THREE.Vector3(...p);

/* The slice faces the viewer: x across, y towards the back of the body, z up the cord. */
function outline() {
  const s = new THREE.Shape();
  s.moveTo(0, 1.55);
  s.bezierCurveTo(1.3, 1.75, 2.35, 0.95, 2.3, -0.05);
  s.bezierCurveTo(2.25, -1.15, 1.2, -1.75, 0.18, -1.55);
  s.lineTo(0, -1.15);
  s.lineTo(-0.18, -1.55);
  s.bezierCurveTo(-1.2, -1.75, -2.25, -1.15, -2.3, -0.05);
  s.bezierCurveTo(-2.35, 0.95, -1.3, 1.75, 0, 1.55);
  return s;
}
/** Grey matter: narrow horns to the back, broad ones to the front. */
function butterfly() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.22);
  s.bezierCurveTo(0.3, 0.3, 0.55, 0.75, 0.86, 1.2);
  s.bezierCurveTo(1.15, 1.35, 1.28, 1.0, 0.98, 0.7);
  s.bezierCurveTo(0.72, 0.42, 0.72, 0.2, 0.92, 0.0);
  s.bezierCurveTo(1.55, -0.35, 1.52, -1.1, 0.95, -1.15);
  s.bezierCurveTo(0.45, -1.15, 0.38, -0.5, 0, -0.3);
  s.bezierCurveTo(-0.38, -0.5, -0.45, -1.15, -0.95, -1.15);
  s.bezierCurveTo(-1.52, -1.1, -1.55, -0.35, -0.92, 0.0);
  s.bezierCurveTo(-0.72, 0.2, -0.72, 0.42, -0.98, 0.7);
  s.bezierCurveTo(-1.28, 1.0, -1.15, 1.35, -0.86, 1.2);
  s.bezierCurveTo(-0.55, 0.75, -0.3, 0.3, 0, 0.22);
  return s;
}
const slab = (shape: THREE.Shape, back: number, front: number) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: front - back, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 });
  g.translate(0, 0, back);
  return organic(g, { amount: 0.012, scale: 6, grain: 10 });
};

const SOMA: Record<'sensory' | 'relay' | 'motor', V> = { sensory: [2.65, 1.5, 0.35], relay: [0.78, 0.35, 0.32], motor: [1.0, -0.72, 0.32] };
const LINES: Record<'sensory' | 'relay' | 'motor' | 'up', V[]> = {
  sensory: [[3.9, 0.55, 0.3], [3.2, 1.35, 0.32], [2.5, 1.6, 0.33], [1.7, 1.55, 0.32], [1.05, 1.08, 0.32], [0.95, 0.72, 0.32]],
  relay: [[0.82, 0.52, 0.32], [0.74, 0.18, 0.34], [0.85, -0.22, 0.34], [0.98, -0.5, 0.32]],
  motor: [[1.05, -0.76, 0.32], [1.45, -1.12, 0.35], [2.1, -1.45, 0.32], [3.0, -1.45, 0.28], [3.9, -0.95, 0.28]],
  up: [[0.9, 0.74, 0.34], [0.55, 0.72, 0.5], [0.4, 0.62, 1.0], [0.38, 0.6, 1.8]],
};

/** A cell body with a few short branches. */
function cell(at: V, size: number, seed: number) {
  const d = dice(seed), list: THREE.BufferGeometry[] = [];
  const ball = new THREE.SphereGeometry(size, 32, 24); ball.translate(...at); list.push(ball);
  for (let i = 0; i < 6; i++) {
    const a = d() * Math.PI * 2, far = size * (1.7 + d() * 0.9);
    const end = v(at).add(new THREE.Vector3(Math.cos(a) * far, Math.sin(a) * far, (d() - 0.3) * size));
    list.push(taper([v(at), v(at).lerp(end, 0.55).add(new THREE.Vector3(d() * 0.08, d() * 0.08, 0.03)), end], (u) => size * 0.34 * (1 - u * 0.85), 14, 8));
  }
  return list;
}

const LOOK = {
  white: { color: '#e9dcc4', roughness: 0.55, clearcoat: 0.35, rim: 0.3, rimColor: '#fff2da', mottle: 0.6, mottleTint: '#b9a894' },
  grey: { color: '#b98d88', roughness: 0.55, clearcoat: 0.35, rim: 0.25, mottle: 0.6, mottleTint: '#86666a' },
  sensory: { color: '#2f8fe0', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  relay: { color: '#35a05a', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  motor: { color: '#e8721f', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  up: { color: '#9a58d8', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
} satisfies Record<string, TissueLook>;

function Slice({ t }: { t: Tools }) {
  const s = useMemo(() => {
    const line = (id: keyof typeof LINES, r: number) => taper(LINES[id].map(v), () => r, 90, 12);
    const neuron = (id: 'sensory' | 'relay' | 'motor', size: number, seed: number) => mergeGeometries([line(id, 0.052), ...cell(SOMA[id], size, seed)])!;
    return {
      white: slab(outline(), -0.5, 0), grey: slab(butterfly(), 0.02, 0.1),
      sensory: neuron('sensory', 0.14, 3), relay: neuron('relay', 0.12, 5), motor: neuron('motor', 0.2, 8), up: line('up', 0.045),
    };
  }, []);
  return (
    <group>
      <Flesh t={t} id="white" shape={s.white} look={LOOK.white} />
      <Flesh t={t} id="grey" shape={s.grey} look={LOOK.grey} />
      {(['sensory', 'relay', 'motor', 'up'] as const).map((id) => <Flesh key={id} t={t} id={id} shape={s[id]} look={LOOK[id]} />)}
    </group>
  );
}

const SHIFT: V = [-0.75, 0, -0.1];
const ANCHORS = Object.fromEntries(Object.entries({
  white: [-1.75, -0.35, 0.12], grey: [-0.95, -0.7, 0.25], sensory: [2.65, 1.52, 0.55], relay: [0.74, 0.12, 0.45], motor: [2.4, -1.47, 0.45], up: [0.38, 0.6, 1.7],
} as Record<string, V>).map(([k, [x, y, z]]) => [k, [x + SHIFT[0], y, z + SHIFT[2]] as V]));

export function Cord3D({ chosen, onChoose }: { chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio parts={SLICE} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0.1, -0.55, 1]} radius={3.25} label="A model of a slice of spinal cord with the three nerve cells of a reflex.">
      {(t) => <group position={SHIFT}><Slice t={t} /></group>}
    </CodeStage>
  );
}
