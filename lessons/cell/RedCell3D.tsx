/**
 * Red blood cells in water of different saltiness, drawn as a 3D render: dimpled discs normally,
 * round and swollen in plain water (bursting in the purest), shrunken and spiky in salty water.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Lighting } from '../../src/engine/three/Lighting';
import { dice, organic } from '../../src/engine/three/organic';
import { makeTissueMaterial } from '../../src/engine/three/tissue';
import type { Cells } from './osmosis';

/** The cell's surface for a given swelling (0 to 1) and shrivelling (0 to 1). */
export function redCell(swell: number, shrivel: number) {
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.getAttribute('position');
  const d = dice(5);
  const spikes = Array.from({ length: 34 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 34, a = i * 2.39996 + d() * 0.4, q = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
  });
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = Math.min(1, Math.hypot(v.x, v.z)), sign = Math.sign(v.y);
    // The measured outline of a resting red cell (Evans and Fung): thick rim, thin dimpled middle.
    const disc = sign * 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.207 + 2.003 * r * r - 1.123 * r ** 4);
    const wide = 1 - 0.18 * swell - 0.14 * shrivel;
    let x = v.x * wide, y = disc * (1 - swell) + v.y * 0.82 * swell, z = v.z * wide;
    if (shrivel > 0) {
      const dir = new THREE.Vector3(v.x, v.y, v.z);
      let spike = 0;
      for (const s of spikes) spike = Math.max(spike, Math.exp(-dir.distanceToSquared(s) / 0.028));
      const out = new THREE.Vector3(x, y * 2.2, z).normalize().multiplyScalar(spike * 0.3 * shrivel);
      x += out.x; y += out.y * 0.6; z += out.z;
    }
    p.setXYZ(i, x, y, z);
  }
  return organic(g, { amount: 0.008 + 0.012 * shrivel, scale: 5, grain: 9, shade: 0.2 });
}

const LOOK = { color: '#c4211f', roughness: 0.3, clearcoat: 0.75, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: '#ff9d8c', rim: 0.45, rimColor: '#ff5b45', mottle: 0.2, mottleTint: '#a8403c' };
const PLACES: { at: [number, number, number]; turn: [number, number, number]; size: number }[] = [
  { at: [0, 0, 0.4], turn: [1.05, 0.15, -0.2], size: 1.3 },
  { at: [-2.1, 1.05, -1.4], turn: [0.5, -0.6, 0.5], size: 0.95 },
  { at: [2.15, -0.95, -1.1], turn: [1.4, 0.7, -0.4], size: 0.9 },
];

function Contents({ state, time, playing }: { state: Cells; time: number; playing: boolean }) {
  const { camera, size, invalidate } = useThree();
  // Stand further back where the space is narrow, so the whole cell shows.
  useEffect(() => { camera.position.z = 8.6 / Math.min(1, (size.width / size.height) * 1.05); invalidate(); }, [camera, size.width, size.height, invalidate]);
  const swell = Math.min(1, Math.max(0, (state.animal - 1) / 0.42));
  const shrivel = Math.min(1, Math.max(0, (1 - state.animal) / 0.36));
  // Shapes are rebuilt in small steps only, so the slider stays quick.
  const s = Math.round(swell * 10) / 10, k = Math.round(shrivel * 10) / 10;
  const shape = useMemo(() => redCell(s, k), [s, k]);
  useEffect(() => () => shape.dispose(), [shape]);
  const material = useMemo(() => makeTissueMaterial(LOOK, true), []);
  useEffect(() => () => material.dispose(), [material]);
  material.transparent = state.burst; material.opacity = state.burst ? 0.38 : 1;
  const grow = 1 + (state.animal - 1) * 0.35;
  const drops = useRef<THREE.Group>(null);
  const bits = useMemo(() => { const d = dice(71); return Array.from({ length: 26 }, () => ({ a: d() * Math.PI * 2, h: d() * 2 - 1, far: 1.7 + d() * 1.1, size: 0.03 + d() * 0.06, phase: d() })); }, []);
  useFrame(() => {
    drops.current?.children.forEach((drop, i) => {
      const b = bits[i]!, inward = i < (state.flow === 'balanced' ? 13 : state.flow === 'in' ? 21 : 5);
      const u = (time * 0.35 + b.phase) % 1, far = 1.35 + (inward ? 1 - u : u) * 1.35;
      const q = Math.sqrt(1 - b.h * b.h);
      drop.position.set(Math.cos(b.a) * q * far * 1.35, b.h * far * 0.9, 0.4 + Math.sin(b.a) * q * far * 0.6);
      ((drop as THREE.Mesh).material as THREE.MeshPhysicalMaterial).color.set(inward ? '#4db4ff' : '#d4efff');
    });
  });
  useEffect(() => invalidate(), [state, time, playing, invalidate]);
  return (
    <>
      {PLACES.map((p, i) => <mesh key={i} geometry={shape} material={material} position={p.at} rotation={p.turn} scale={p.size * grow} />)}
      {state.burst && bits.map((b, i) => (
        <mesh key={i} material={material} position={[Math.cos(b.a) * b.far, b.h * 1.2, 0.5 + Math.sin(b.a) * 0.5]} scale={b.size * 2}><icosahedronGeometry args={[1, 1]} /></mesh>
      ))}
      <group ref={drops}>
        {bits.map((b, i) => <mesh key={i} scale={b.size + 0.035}><sphereGeometry args={[1, 16, 12]} /><meshPhysicalMaterial roughness={0.05} clearcoat={1} transparent opacity={0.85} /></mesh>)}
      </group>
    </>
  );
}

export function RedCell3D(props: { state: Cells; time: number; playing: boolean }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 7.4], fov: 34 }} gl={{ antialias: true, alpha: true }}>
      <Lighting />
      <Contents {...props} />
    </Canvas>
  );
}
