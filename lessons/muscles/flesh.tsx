/** A mesh of living-looking material belonging to a part: lit when chosen, faded when another is. */
import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { Tools } from '../../src/engine/three/CodeStage';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';

export function Flesh({ t, id, shape, look, opacity = 1, order = 0 }: { t: Tools; id?: string; shape: THREE.BufferGeometry; look: TissueLook; opacity?: number; order?: number }) {
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a7f78', ...look }, !!shape.getAttribute('_tissue'));
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    return m;
  }, [look, shape, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id ?? ''));
  material.emissive.copy(t.tone(look.color, id ?? ''));
  material.emissiveIntensity = id ? t.glow(id) : 0;
  return <mesh geometry={shape} material={material} renderOrder={order} {...(id ? t.pick(id) : { raycast: () => null })} />;
}
