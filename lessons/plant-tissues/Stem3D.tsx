/**
 * A young stem with a wedge cut out of its front, built in code: the slice across the top and the two
 * lengthwise faces are painted cell by cell, and the outside has surface cells and fine hairs.
 */
import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, sheet } from '../../src/engine/three/organic';
import { STEM_PARTS, type StemId } from './content';
import { Many, v3, type V } from './flesh';
import { GAP, cutAway } from './section';
import { code, paintFace, paintSkin, paintSlice, type Painted } from './stemTexture';

const R = 2, H = 3;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** The outline of the stem: a little uneven, with shallow ridges. */
const outline = (deg: number) => 1 + noise(Math.sin(rad(deg)) * 2.2, Math.cos(rad(deg)) * 2.2, 0.4) * 0.025 + Math.cos(rad(deg) * 26) * 0.006;
const place = (r: number, deg: number, y: number): V => [Math.sin(rad(deg)) * r * R * outline(deg), y, Math.cos(rad(deg)) * r * R * outline(deg)];
const point = (r: number, deg: number, y: number) => v3(...place(r, deg, y));
/** From one cut face round the back to the other. */
const around = (u: number) => GAP[1] + u * (360 - (GAP[1] - GAP[0]));

/** The slice at one end of the stem, with picture coordinates matching `paintSlice`. */
function cap(y: number, bulge: number) {
  const g = sheet((u, v) => point(v, around(u), y + (1 - v * v) * bulge + noise(Math.sin(rad(around(u))) * v * 5, Math.cos(rad(around(u))) * v * 5, y) * 0.025), 220, 40);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i), a = rad(around(u)); uv.setXY(i, 0.5 + (Math.sin(a) * v) / 2, 0.5 - (Math.cos(a) * v) / 2); }
  g.computeVertexNormals();
  return g;
}
/** One lengthwise cut face, from the middle of the stem to its surface. */
function face(deg: number) {
  const g = sheet((u, v) => point(u, deg, H / 2 - v * H), 40, 60);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  g.computeVertexNormals();
  return g;
}
const skin = () => { const g = sheet((u, v) => point(1, around(u), H / 2 - v * H), 360, 24); g.computeVertexNormals(); return g; };

/* The painting takes a moment, so it is done once and kept. */
let kept: { slice: Painted; left: Painted; right: Painted; skin: Painted } | null = null;
const pictures = () => (kept ??= { slice: paintSlice(), left: paintFace(GAP[0]), right: paintFace(GAP[1]), skin: paintSkin() });

/** A wet, painted tissue surface which can light one tissue and dim the rest. */
function surface(p: Painted, bump: number) {
  const map = new THREE.CanvasTexture(p.colour);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(p.height);
  bumpMap.anisotropy = 4;
  const ids = new THREE.DataTexture(p.ids, p.w, p.h, THREE.RedFormat, THREE.UnsignedByteType);
  ids.needsUpdate = true;
  const chosen = { value: 0 };
  const material = new THREE.MeshPhysicalMaterial({ map, bumpMap, bumpScale: bump, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.3, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.07 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uIds = { value: ids }; shader.uniforms.uChosen = chosen;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uIds; uniform float uChosen;')
      .replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'float tid = floor(texture2D(uIds, vec2(vMapUv.x, 1.0 - vMapUv.y)).r * 255.0 + 0.5);',
        'float lit = uChosen > 0.5 && abs(tid - uChosen) < 0.5 ? 1.0 : 0.0;',
        'float dim = uChosen > 0.5 ? 1.0 - lit : 0.0;',
        'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.025, 0.04, 0.03), dim * 0.78);',
      ].join('\n'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = totalEmissiveRadiance * (1.0 - dim) + diffuseColor.rgb * lit * 0.2;');
  };
  material.customProgramCacheKey = () => 'stem-surface';
  return { material, chosen, dispose: () => { map.dispose(); bumpMap.dispose(); ids.dispose(); material.dispose(); } };
}

const hair = new THREE.ConeGeometry(0.07, 1, 5, 1).translate(0, 0.5, 0);
const HAIR = { color: '#e4efc8', roughness: 0.6, clearcoat: 0.2, rim: 0.5, rimColor: '#ffffff' };

function Stem({ t }: { t: Tools }) {
  const made = useMemo(() => {
    const p = pictures();
    const parts = [
      { p: p.slice, shape: cap(H / 2, 0.04), bump: 2.2 },
      { p: p.slice, shape: cap(-H / 2, -0.04), bump: 2.2 },
      { p: p.left, shape: face(GAP[0]), bump: 2 },
      { p: p.right, shape: face(GAP[1]), bump: 2 },
      { p: p.skin, shape: skin(), bump: 1.6 },
    ];
    return parts.map((x) => ({ ...x, s: surface(x.p, x.bump) }));
  }, []);
  useEffect(() => () => made.forEach((m) => { m.s.dispose(); m.shape.dispose(); }), [made]);
  const hairs = useMemo(() => {
    const d = dice(3), out: { at: V; size: number; turn: THREE.Euler }[] = [], o = new THREE.Object3D(), up = v3(0, 1, 0);
    while (out.length < 520) {
      const deg = d() * 360, y = (d() - 0.5) * H;
      if (cutAway(deg)) continue;
      const a = rad(deg);
      o.quaternion.setFromUnitVectors(up, v3(Math.sin(a), 0.35 + d() * 0.5, Math.cos(a)).normalize());
      out.push({ at: place(0.998, deg, y), size: 0.06 + d() * d() * 0.13, turn: o.rotation.clone() });
    }
    return out;
  }, []);
  const chosen = t.chosen ? code(t.chosen as StemId) : 0;
  made.forEach((m) => { m.s.chosen.value = chosen; });
  const tap = (p: Painted) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6 || !e.uv) return;
    const x = Math.min(p.w - 1, Math.max(0, Math.floor(e.uv.x * p.w))), y = Math.min(p.h - 1, Math.max(0, Math.floor((1 - e.uv.y) * p.h)));
    const part = STEM_PARTS[p.ids[y * p.w + x]! - 1];
    if (part) t.pick(part.id).onClick(e);
  };
  return (
    <group>
      {made.map((m, i) => <mesh key={i} geometry={m.shape} material={m.s.material} onClick={tap(m.p)} />)}
      <Many t={t} id="epidermis" shape={hair} look={HAIR} items={hairs} />
    </group>
  );
}

const ANCHORS: Record<StemId, V> = {
  epidermis: place(1.03, -68, 0.15),
  collenchyma: place(0.915, 143, H / 2 + 0.08),
  sclerenchyma: place(0.775, -95, H / 2 + 0.1),
  phloem: place(0.675, 115, H / 2 + 0.1),
  cambium: place(0.6, -155, H / 2 + 0.1),
  xylem: place(0.49, GAP[0] + 1.5, 0.35),
  parenchyma: place(0.2, 175, H / 2 + 0.12),
};

export function Stem3D({ chosen, onChoose }: { chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio parts={STEM_PARTS} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0.16, 0.72, 0.76]} radius={2.45}
      label="A model of a young stem with a wedge cut out, showing its tissues.">
      {(t) => <Stem t={t} />}
    </CodeStage>
  );
}
