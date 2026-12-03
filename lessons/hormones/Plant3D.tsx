/**
 * A teaching model built in code: a young potted plant whose stem lengthens, bends or droops, and a round
 * close-up of growing cells beside it.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart } from '../../src/engine/three/CodeStage';
import { dice, organic, sheet } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import type { Shape } from './plants';

interface Props { shape: Shape; lamp: boolean; parts: CodePart[]; chosen: string | null; onChoose: (id: string | null) => void }

/** A leaf surface with its veins, painted once. */
function veins() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!, r = dice(4);
  g.fillStyle = '#4c8a2b'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(140,190,70,0.16)' : 'rgba(20,60,10,0.16)'; g.beginPath(); g.arc(r() * 512, r() * 256, 1 + r() * 5, 0, 7); g.fill(); }
  const line = (a: [number, number], b: [number, number], end: [number, number], width: number) => { g.strokeStyle = 'rgba(205,228,140,0.7)'; g.lineWidth = width; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...end); g.stroke(); };
  line([0, 128], [256, 128], [500, 128], 6);
  for (let x = 40; x < 430; x += 62) for (const s of [-1, 1]) { line([x, 128], [x + 55, 128 + s * 35], [x + 90, 128 + s * 105], 2.4); line([x + 40, 128 + s * 32], [x + 70, 128 + s * 38], [x + 100, 128 + s * 55], 1); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** One leaf, 1 long, reaching along +x; `droop` makes it hang and curl. */
function leaf(droop: number) {
  return sheet((u, v) => {
    const side = v * 2 - 1;
    const half = 0.3 * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)) ** 0.8 * (1 - u * 0.35);
    const angle = 0.45 - u * 0.35 - droop * (0.9 + u * 1.3);
    return new THREE.Vector3(u * Math.cos(angle), u * Math.sin(angle) + Math.abs(side) * half * (0.25 - droop * 0.8) + Math.sin(u * 17) * side * side * 0.012, side * half * (1 - droop * 0.35));
  }, 40, 16);
}

const mat = (look: TissueLook) => makeTissueMaterial(look, true);
const BASE = -1.35;
/** Height up the stem, turn round it, and size of each leaf. */
const LEAVES: [number, number, number][] = [[0.28, 0.2, 0.9], [0.4, 3.3, 0.9], [0.57, 1.3, 0.8], [0.7, 4.4, 0.75], [0.84, 0.5, 0.6], [0.92, 3.6, 0.5], [0.99, 2.2, 0.3], [0.98, 5.4, 0.3]];

export function Plant3D({ shape, lamp, parts, chosen, onChoose }: Props) {
  const model = useMemo(() => {
    const profile = [[0, -0.9], [0.5, -0.9], [0.55, -0.86], [0.74, -0.03], [0.82, -0.02], [0.83, 0.15], [0.74, 0.16], [0.7, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
    const r = dice(8);
    const crumbs = Array.from({ length: 140 }, () => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.66; return { p: [Math.cos(a) * d, 0.05 + r() * 0.04, Math.sin(a) * d] as [number, number, number], s: 0.035 + r() * 0.055, a: r() * 6 }; });
    return {
      crumbs,
      leafMat: new THREE.MeshPhysicalMaterial({ map: veins(), roughness: 0.5, clearcoat: 0.25, side: THREE.DoubleSide }),
      pot: organic(new THREE.LatheGeometry(profile, 72), { amount: 0.008, scale: 4, grain: 14, shade: 0.2 }),
      soil: organic(new THREE.CircleGeometry(0.72, 48).rotateX(-Math.PI / 2), { amount: 0, shade: 0.4 }),
      crumb: organic(new THREE.IcosahedronGeometry(1, 2), { amount: 0.3, scale: 2, shade: 0.5 }),
      cell: organic(new THREE.SphereGeometry(1, 40, 30), { amount: 0.04, scale: 2, shade: 0.25 }),
      m: {
        pot: mat({ color: '#a9573a', roughness: 0.8, clearcoat: 0, mottle: 0.4 }), soil: mat({ color: '#3d2a1c', roughness: 0.95, clearcoat: 0 }),
        stem: mat({ color: '#6c9c3a', roughness: 0.55 }), tip: mat({ color: '#a6cc55', roughness: 0.45 }),
        wall: new THREE.MeshPhysicalMaterial({ color: '#bfe08a', transparent: true, opacity: 0.5, roughness: 0.2, clearcoat: 1, depthWrite: false }),
        core: mat({ color: '#7a5aa0' }), dish: new THREE.MeshPhysicalMaterial({ color: '#1f3320', roughness: 0.8 }),
        rim: new THREE.MeshPhysicalMaterial({ color: '#d8e6d0', roughness: 0.3 }),
        glass: new THREE.MeshStandardMaterial({ color: '#fff2b0', emissive: '#ffdc6a', emissiveIntensity: 1.2 }),
      },
    };
  }, []);

  // The stem: it curves towards the lamp on the left, and sags a little when wilting.
  const tall = 1.75 * shape.tall;
  const { curve, stem } = useMemo(() => {
    const points = Array.from({ length: 13 }, (_, i) => {
      const u = i / 12;
      const turn = shape.bend * u * u;
      return new THREE.Vector3(-Math.sin(turn) * u * tall * 0.75 + shape.wilt * u ** 4 * 0.22, BASE + u * tall * Math.cos(turn * 0.55) - shape.wilt * u ** 4 * 0.1, 0);
    });
    const curve = new THREE.CatmullRomCurve3(points);
    return { curve, stem: new THREE.TubeGeometry(curve, 60, 0.06, 16) };
  }, [tall, shape.bend, shape.wilt]);
  const blade = useMemo(() => leaf(shape.wilt), [shape.wilt]);
  const tip = curve.getPointAt(1);

  const low = curve.getPointAt(0.15), mid = curve.getPointAt(0.4);
  const anchors: Record<string, [number, number, number]> = {
    tip: [tip.x - 0.25, tip.y + 0.2, 0.2], stem: [low.x - 0.25, low.y + 0.05, 0.2],
    leaf: [mid.x - 0.85, mid.y + 0.25 - shape.wilt * 0.7, 0.15], cells: [1.55, 1.7, 0.2],
  };
  const { m } = model;
  for (const [id, material] of [['stem', m.stem], ['tip', m.tip], ['cells', m.core]] as const) material.emissive.set(chosen === id ? '#8a5a00' : '#000000');
  model.leafMat.emissive.set(chosen === 'leaf' ? '#4a3600' : '#000000');
  // Cells packed in a round window, shrinking a little as there are more of them.
  const size = 0.62 / Math.sqrt(shape.cells + 1.5);
  const cells = Array.from({ length: shape.cells }, (_, i) => {
    const d = 0.55 * Math.sqrt((i + 0.5) / shape.cells), a = i * 2.39996;
    return [Math.cos(a) * d, Math.sin(a) * d] as const;
  });
  return (
    <CodeStage parts={parts} anchors={anchors} chosen={chosen} onChoose={onChoose} from={[0, 0.12, 1]} radius={2.45} studio
      label="A model of a young plant in a pot, with a round close-up of growing cells.">
      {({ pick }) => (
        <group>
          <group position={[0, BASE - 0.06, 0]}>
            <mesh geometry={model.pot} material={m.pot} />
            <mesh geometry={model.soil} material={m.soil} position={[0, 0.03, 0]} />
            {model.crumbs.map((c, i) => <mesh key={i} geometry={model.crumb} material={m.soil} position={c.p} scale={c.s} rotation={[c.a, c.a * 2, 0]} />)}
          </group>
          <mesh geometry={stem} material={m.stem} {...pick('stem')} />
          <group {...pick('leaf')}>
            {LEAVES.map(([u, turn, long], i) => (
              <group key={i} position={curve.getPointAt(u)} rotation={[0, turn, 0]}>
                <mesh geometry={blade} material={model.leafMat} scale={long * 1.1} />
              </group>
            ))}
          </group>
          <mesh geometry={model.cell} material={m.tip} position={tip} scale={[0.09, 0.15, 0.09]} {...pick('tip')} />
          <group position={[1.35, 1, 0]} {...pick('cells')}>
            <mesh material={m.dish} position={[0, 0, -0.12]}><circleGeometry args={[0.7, 64]} /></mesh>
            <mesh material={m.rim} position={[0, 0, -0.1]}><torusGeometry args={[0.7, 0.025, 12, 80]} /></mesh>
            {cells.map(([x, y], i) => (
              <group key={i} position={[x, y, 0]}>
                <mesh geometry={model.cell} material={m.core} scale={size * 0.34} />
                <mesh geometry={model.cell} material={m.wall} scale={[size, size, size * 0.7]} />
              </group>
            ))}
          </group>
          {lamp && (
            <group position={[-1.5, 1.2, 0]}>
              <mesh material={m.glass}><sphereGeometry args={[0.18, 32, 24]} /></mesh>
              <pointLight color="#ffe7a0" intensity={4} distance={5} />
            </group>
          )}
        </group>
      )}
    </CodeStage>
  );
}
