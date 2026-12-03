/** The left upper arm, forearm and hand from real anatomy data, bent at the elbow by `pose.ts`. */
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import type { TissueLook } from '../../src/engine/three/tissue';
import type { Signals } from './arm';
import { ARM_PARTS, BONE } from './content';
import { Flesh } from './flesh';
import { bendMuscle, ELBOW, measure, turn, type Muscle, type V } from './pose';

const URL = '/models/arm.glb';
const SCALE = 8;
const CENTRE: V = [0.205, 0.215, 0.115];
const world = ([x, y, z]: V): V => [(x - CENTRE[0]) * SCALE, (y - CENTRE[1]) * SCALE, (z - CENTRE[2]) * SCALE];

const REST: TissueLook = { color: '#8e4641', roughness: 0.45, clearcoat: 0.4, sheen: 0.3, sheenColor: '#ff9d8a', rim: 0.2, mottle: 0.45, mottleTint: '#704040', fat: 0.95, fatColor: '#e4d8c4' };
const PULLING: TissueLook = { ...REST, color: '#d63a2c', clearcoat: 0.6, rim: 0.55, rimColor: '#ffc0a0' };

function useBent(muscle: Muscle, source: THREE.BufferGeometry, angle: number) {
  const base = useMemo(() => {
    const p = source.getAttribute('position');
    const pos = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) pos.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
    return { pos, shape: measure(pos) };
  }, [source]);
  const bent = useMemo(() => {
    const g = source.clone();
    g.setAttribute('position', new THREE.BufferAttribute(base.pos.slice(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(base.pos.length), 3));
    return g;
  }, [source, base]);
  useLayoutEffect(() => {
    const to = bent.getAttribute('position') as THREE.BufferAttribute;
    bendMuscle(muscle, base.shape, base.pos, angle, to.array as Float32Array);
    to.needsUpdate = true;
    bent.computeVertexNormals(); bent.computeBoundingSphere(); bent.computeBoundingBox();
  }, [muscle, base, bent, angle]);
  useEffect(() => () => bent.dispose(), [bent]);
  return bent;
}

function Arm({ t, angle, signals }: { t: Tools; angle: number; signals: Signals }) {
  const { nodes } = useGLTF(URL, false, false) as unknown as { nodes: Record<string, THREE.Mesh> };
  const g = (name: string) => nodes[name]!.geometry;
  const biceps = useBent('biceps', g('biceps'), angle);
  const brachialis = useBent('brachialis', g('brachialis'), angle);
  const triceps = useBent('triceps', g('triceps'), angle);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  useEffect(() => { gl.domElement.dataset.angle = angle.toFixed(0); invalidate(); }, [angle, signals, gl, invalidate]);
  return (
    <group position={[-CENTRE[0] * SCALE, -CENTRE[1] * SCALE, -CENTRE[2] * SCALE]} scale={SCALE}>
      <Flesh t={t} shape={g('shoulder')} look={BONE} />
      <Flesh t={t} shape={g('humerus')} look={BONE} />
      {/* The forearm and hand turn as one about the elbow. */}
      <group position={ELBOW} rotation={[(-angle * Math.PI) / 180, 0, 0]}>
        <group position={[-ELBOW[0], -ELBOW[1], -ELBOW[2]]}>
          <Flesh t={t} id="forearm" shape={g('forearm')} look={BONE} />
        </group>
      </group>
      <Flesh t={t} id="biceps" shape={biceps} look={signals.biceps ? PULLING : REST} />
      <Flesh t={t} id="biceps" shape={brachialis} look={signals.biceps ? PULLING : REST} />
      <Flesh t={t} id="triceps" shape={triceps} look={signals.triceps ? PULLING : REST} />
    </group>
  );
}

export function Arm3D({ angle, signals, chosen, onChoose }: { angle: number; signals: Signals; chosen: string | null; onChoose: (id: string | null) => void }) {
  const anchors: Record<string, V> = {
    biceps: world([0.19, 0.4 + angle * 0.00025, 0.006]),
    triceps: world([0.2, 0.38, -0.085]),
    forearm: world(turn([0.255, 0.11, -0.01], angle)),
  };
  return (
    <CodeStage studio parts={ARM_PARTS} anchors={anchors} chosen={chosen} onChoose={onChoose} from={[1, 0.08, 0.22]} radius={3.45}
      label="A model of a left arm seen from the side, with the biceps in front and the triceps behind.">
      {(t) => <Arm t={t} angle={angle} signals={signals} />}
    </CodeStage>
  );
}
