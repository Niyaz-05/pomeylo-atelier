/** A glass tube of blood separating into layers. A model; the layer heights follow blood.ts. */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CodePart, Tools } from '../../src/engine/three/CodeStage';
import type { layers } from './blood';

const R = 0.62, BASE = -1.75, FILL = 3.4;
const BLOOD = '#8a0f14', PACKED = '#55060b';

export const LAYER_PARTS: CodePart[] = [
  { id: 'plasma', name: 'Plasma (top)', text: 'A pale yellow liquid. It carries dissolved food, carbon dioxide, nitrogen wastes and salts.' },
  { id: 'middle', name: 'White cells and platelets', text: 'A very thin pale layer in the middle. White cells help fight germs; platelets help clotting.' },
  { id: 'red', name: 'Red blood cells (bottom)', text: 'These sink to the bottom. Red cells carry oxygen, held by haemoglobin.' },
];

export function TubeScene({ tools, heights }: { tools: Tools; heights: ReturnType<typeof layers> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [heights, tools.chosen, invalidate]);
  const mixedH = heights.mixed * FILL, redH = heights.red * FILL;
  // The middle layer is drawn thicker than it is, so that it can be seen.
  const midH = heights.middle * FILL * 3, plasmaH = heights.plasma * FILL - (midH - heights.middle * FILL);
  const glass = useMemo(() => {
    // Rounded bottom, straight side, small lip.
    const pts = [new THREE.Vector2(0.001, -R - 0.07)];
    for (let i = 1; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.cos(a) * (R + 0.07), Math.sin(a) * (R + 0.07))); }
    pts.push(new THREE.Vector2(R + 0.07, FILL + 0.25), new THREE.Vector2(R + 0.14, FILL + 0.35));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  useEffect(() => () => glass.dispose(), [glass]);
  const material = (id: string, colour: string, extra: { opacity?: number; rough?: number } = {}) => (
    <meshPhysicalMaterial color={tools.tone(colour, id)} roughness={extra.rough ?? 0.18} clearcoat={1} clearcoatRoughness={0.08}
      transparent={extra.opacity !== undefined} opacity={extra.opacity ?? 1} emissive={tools.chosen === id ? '#ffb020' : colour} emissiveIntensity={tools.chosen === id ? 0.24 : 0.07} />
  );
  const liquid = (id: string, colour: string, from: number, h: number, extra?: { opacity?: number; rough?: number }) => h > 0.004 && (
    <mesh position={[0, BASE + from + h / 2, 0]} {...tools.pick(id)}>
      <cylinderGeometry args={[R, R, h, 64]} />
      {material(id, colour, extra)}
    </mesh>
  );
  const bottom = heights.red > 0 ? PACKED : BLOOD;
  return (
    <group>
      <mesh position={[0, BASE, 0]} rotation={[Math.PI, 0, 0]} {...tools.pick('red')}>
        <sphereGeometry args={[R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {material('red', bottom)}
      </mesh>
      {liquid('red', PACKED, 0, redH)}
      {liquid('mixed', BLOOD, redH, mixedH)}
      {liquid('middle', '#eadfc8', redH + mixedH, midH, { rough: 0.45 })}
      {liquid('plasma', '#e8b640', redH + mixedH + midH, plasmaH, { opacity: 0.72 })}
      <mesh geometry={glass} position={[0, BASE, 0]} renderOrder={3} raycast={() => null}>
        <meshPhysicalMaterial color="#dcecf5" transparent opacity={0.17} roughness={0.03} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, BASE + FILL + 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[R + 0.13, 0.035, 12, 64]} />
        <meshPhysicalMaterial color="#e8f3fa" transparent opacity={0.6} roughness={0.05} clearcoat={1} />
      </mesh>
    </group>
  );
}

export const LAYER_ANCHORS: Record<string, [number, number, number]> = {
  plasma: [0.92, BASE + FILL * 0.8, 0], middle: [-0.92, BASE + FILL * 0.455, 0], red: [0.92, BASE + FILL * 0.15, 0],
};
