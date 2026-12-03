/**
 * A teaching model built in code: a blood vessel cut open, with red cells, sugar grains and insulin beads
 * drifting along it, a piece of pancreas that releases the insulin, and body cells that take sugar in.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart } from '../../src/engine/three/CodeStage';
import { dice, organic } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';

interface Props { time: number; level: number; insulin: number; releasing: number; parts: CodePart[]; chosen: string | null; onChoose: (id: string | null) => void }

const mat = (look: TissueLook) => makeTissueMaterial(look, true);
const R = 1.05, LONG = 6.2;

/** Places in the vessel that stay the same from frame to frame. */
function seats(n: number, seed: number) {
  const r = dice(seed);
  return Array.from({ length: n }, () => ({ x: r() * LONG, y: (r() - 0.5) * 1.35, z: (r() - 0.62) * 1.05, a: r() * 6.28, speed: 0.55 + r() * 0.35 }));
}
const along = (x: number) => (((x % LONG) + LONG) % LONG) - LONG / 2;

export function Vessel3D({ time, level, insulin, releasing, parts, chosen, onChoose }: Props) {
  const model = useMemo(() => {
    // The wall: the back of a tube, open towards the viewer.
    const wall = (radius: number) => {
      const g = new THREE.CylinderGeometry(radius, radius, LONG, 72, 40, true, Math.PI * 0.52, Math.PI * 1.28);
      g.rotateZ(Math.PI / 2);
      return organic(g, { amount: 0.045, scale: 2.2, shade: 0.3 });
    };
    // A red cell: a disc thinner in the middle.
    const outline = [[0, -0.035], [0.07, -0.04], [0.13, -0.07], [0.175, -0.055], [0.19, 0], [0.175, 0.055], [0.13, 0.07], [0.07, 0.04], [0, 0.035]].map(([x, y]) => new THREE.Vector2(x, y));
    const red = organic(new THREE.LatheGeometry(outline, 32), { amount: 0.004, scale: 8, shade: 0.1 });
    const lump = (radius: number, amount: number, seed: number) => organic(new THREE.SphereGeometry(radius, 48, 36), { amount, scale: 5, seed, shade: 0.5 });
    const r = dice(9);
    const gland = Array.from({ length: 26 }, (_, i) => ({ g: lump(0.19 + r() * 0.09, 0.035, i), p: [(r() - 0.5) * 1.5, (r() - 0.5) * 0.45, (r() - 0.5) * 0.45] as [number, number, number] }));
    const cells = Array.from({ length: 7 }, (_, i) => organic(new THREE.SphereGeometry(0.42, 48, 36), { amount: 0.05, scale: 2.6, seed: 40 + i, shade: 0.4 }));
    return {
      outer: wall(R + 0.14), inner: wall(R), red, gland, cells, grain: new THREE.OctahedronGeometry(0.062, 0), bead: new THREE.SphereGeometry(0.072, 16, 12),
      islet: lump(0.27, 0.03, 77), nucleus: lump(0.11, 0.012, 5),
      m: {
        outer: mat({ color: '#a9544c', roughness: 0.55 }), inner: mat({ color: '#d4766c', roughness: 0.35 }), red: mat({ color: '#a8201c', roughness: 0.32 }),
        sugar: new THREE.MeshPhysicalMaterial({ color: '#fbf7ee', roughness: 0.12, clearcoat: 1, emissive: '#3a362c' }),
        insulin: new THREE.MeshPhysicalMaterial({ color: '#8f6ae0', roughness: 0.25, clearcoat: 0.7, emissive: '#26104e' }),
        gland: mat({ color: '#d99a66' }), islet: mat({ color: '#f0d9b0' }), cell: mat({ color: '#a4584a', roughness: 0.4 }), nucleus: mat({ color: '#5a2c4c' }),
      },
    };
  }, []);
  const drift = useMemo(() => ({ red: seats(30, 3), sugar: seats(90, 11), insulin: seats(34, 23) }), []);

  const sugars = Math.round(Math.max(4, Math.min(90, (level - 55) * 0.55)));
  const beads = Math.round(Math.min(34, insulin * 30));
  const { m } = model;
  // The chosen part glows.
  const lit: [string, THREE.MeshPhysicalMaterial, string][] = [['pancreas', m.gland, '#000000'], ['insulin', m.insulin, '#26104e'], ['sugar', m.sugar, '#3a362c'], ['blood', m.red, '#000000'], ['cells', m.cell, '#000000']];
  for (const [id, material, base] of lit) material.emissive.set(chosen === id ? '#8a5a00' : base);
  // The insulin-making patch glows with how much is being released.
  m.islet.emissive.set('#ffc860');
  m.islet.emissiveIntensity = Math.min(0.6, Math.max(0, releasing));

  const anchors: Record<string, [number, number, number]> = {
    pancreas: [-1.9, 1.75, 0.5], insulin: [-1.15, 0.8, 0.7], sugar: [0.1, 0.15, 0.85], blood: [1.5, -0.45, 0.85], cells: [1.2, -1.75, 0.7],
  };
  // Beads on their way out of the pancreas, and sugar on its way into the cells while insulin is high.
  const leaving = Math.round(Math.min(7, releasing * 10));
  const entering = Math.round(Math.min(10, Math.max(0, insulin - 0.2) * 18));
  return (
    <CodeStage parts={parts} anchors={anchors} chosen={chosen} onChoose={onChoose} from={[0.06, 0.12, 1]} radius={2.75} studio
      label="A model of a cut blood vessel with red cells, sugar and insulin, a piece of pancreas above and body cells below.">
      {({ pick }) => (
        <group position={[0, -0.12, 0]}>
          <group {...pick('blood')}>
            <mesh geometry={model.outer} material={m.outer} />
            <mesh geometry={model.inner} material={m.inner} />
            {drift.red.map((p, i) => <mesh key={i} geometry={model.red} material={m.red} position={[along(p.x + time * p.speed), p.y, p.z - 0.1]} rotation={[p.a + time * 0.5, p.a * 2, time * 0.3 + p.a]} />)}
          </group>
          <group {...pick('sugar')}>
            {drift.sugar.slice(0, sugars).map((p, i) => <mesh key={i} geometry={model.grain} material={m.sugar} position={[along(p.x + time * p.speed * 1.1), p.y * 1.05, p.z * 0.7 + 0.35]} rotation={[p.a, time + p.a, 0]} />)}
            {Array.from({ length: entering }, (_, i) => {
              const k = (time * 0.6 + i / entering) % 1;
              return <mesh key={`in${i}`} geometry={model.grain} material={m.sugar} position={[-1.3 + (i % 5) * 0.65, -0.75 - k * 1, 0.6]} rotation={[time, i, 0]} />;
            })}
          </group>
          <group {...pick('insulin')}>
            {drift.insulin.slice(0, beads).map((p, i) => <mesh key={i} geometry={model.bead} material={m.insulin} position={[along(p.x + time * p.speed), p.y * 1.1, p.z * 0.6 + 0.45]} />)}
            {Array.from({ length: leaving }, (_, i) => {
              const k = (time * 0.7 + i / leaving) % 1;
              return <mesh key={`out${i}`} geometry={model.bead} material={m.insulin} position={[-1.7 + k * 0.7 + Math.sin(i * 2) * 0.1, 1.5 - k * 0.9, 0.45]} />;
            })}
          </group>
          <group position={[-1.75, 1.65, 0]} {...pick('pancreas')}>
            {model.gland.map((l, i) => <mesh key={i} geometry={l.g} material={m.gland} position={l.p} />)}
            <mesh geometry={model.islet} material={m.islet} position={[0, 0, 0.32]} />
          </group>
          <group position={[0, -1.65, 0]} {...pick('cells')}>
            {model.cells.map((g, i) => (
              <group key={i} position={[-1.95 + i * 0.65, i % 2 ? -0.28 : 0, i % 2 ? 0.1 : -0.15]}>
                <mesh geometry={g} material={m.cell} scale={[1.05, 0.82, 0.8]} />
                <mesh geometry={model.nucleus} material={m.nucleus} position={[0.05, 0, 0.31]} />
              </group>
            ))}
          </group>
        </group>
      )}
    </CodeStage>
  );
}
