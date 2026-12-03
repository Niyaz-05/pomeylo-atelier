/** Small helpers shared by the 3D models: living-looking meshes that belong to a named part. */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Tools } from '../../src/engine/three/CodeStage';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';

export type V = [number, number, number];
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** One mesh of living material belonging to a part: lit when chosen, faded when another is. */
export function Flesh({ t, id, shape, look, glow = 0, opacity = 1, ...place }: { t: Tools; id: string; shape: THREE.BufferGeometry; look: TissueLook; /** Extra light of its own. */ glow?: number; opacity?: number; position?: V; rotation?: V; scale?: V | number }) {
  const baked = !!shape.getAttribute('_tissue');
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a8f68', ...look }, baked);
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    return m;
  }, [look, baked, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id) + glow;
  return <mesh geometry={shape} material={material} {...place} {...t.pick(id)} />;
}

/** Many small copies of one shape (grains, pits, hairs). */
export function Many({ t, id, shape, look, items }: { t: Tools; id: string; shape: THREE.BufferGeometry; look: TissueLook; items: { at: V; size: number; turn?: THREE.Euler }[] }) {
  const material = useMemo(() => makeTissueMaterial({ ao: 0, mottle: 0, ...look }, false), [look]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(shape, material, items.length);
    const o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(...it.at); o.scale.setScalar(it.size); o.rotation.copy(it.turn ?? new THREE.Euler()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    return m;
  }, [shape, material, items]);
  return <primitive object={mesh} {...t.pick(id)} />;
}
