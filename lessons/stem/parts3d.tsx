/** Shapes and surfaces shared by the stem models: tapering stems, leaves with veins, see-through skin and moving beads. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Tools } from '../../src/engine/three/CodeStage';
import { noise, organic, sheet } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';

export type V = [number, number, number];
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const curve = (points: THREE.Vector3[]) => new THREE.CatmullRomCurve3(points, false, 'centripetal');

/** A round, living tube along a line, its radius changing along the way. Its faces are in order from start to end. */
export function taper(line: THREE.Curve<THREE.Vector3>, radius: (u: number) => number, along = 60, round = 20, rough = 0.004) {
  const frames = line.computeFrenetFrames(along, false);
  const positions: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const u = i / along, at = line.getPointAt(u), r = radius(u), n = frames.normals[i]!, b = frames.binormals[i]!;
    for (let j = 0; j <= round; j++) {
      const a = (j / round) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
      positions.push(at.x + n.x * c + b.x * s, at.y + n.y * c + b.y * s, at.z + n.z * c + b.z * s);
      uvs.push(j / round, u);
    }
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j, d = a + round + 1;
    index.push(a, a + 1, d, a + 1, d + 1, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  return organic(g, { amount: rough, scale: 6, grain: 14, shade: 0.25 });
}

/**
 * Tissue material, optionally see-through: clear where it faces the viewer and denser towards its edges,
 * like the skin of a medical illustration.
 */
export function material(look: TissueLook, baked: boolean, clear?: number) {
  const m = makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a9468', sheenColor: '#e8ffc8', rimColor: '#e0ffb0', ...look }, baked);
  if (clear !== undefined) {
    m.transparent = true; m.opacity = clear; m.depthWrite = false; m.side = THREE.FrontSide;
    const tissue = m.onBeforeCompile.bind(m);
    m.onBeforeCompile = (shader, renderer) => {
      tissue(shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a = mix(diffuseColor.a, 0.78, pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.2));\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => (baked ? 'stem-glass-baked' : 'stem-glass');
  }
  return m;
}

/** One mesh of living material belonging to a part: lit when chosen, faded when another is. */
export function Flesh({ t, id, shape, look, clear, glow = 0, order = 0, ...place }: { t: Tools; id: string; shape: THREE.BufferGeometry; look: TissueLook; clear?: number; glow?: number; order?: number; position?: V; rotation?: V; scale?: V | number }) {
  const baked = !!shape.getAttribute('_tissue');
  const m = useMemo(() => material(look, baked, clear), [look, baked, clear]);
  useEffect(() => () => m.dispose(), [m]);
  const colour = t.tone(look.color, id);
  m.color.copy(colour); m.emissive.copy(colour);
  m.emissiveIntensity = t.glow(id) + glow;
  // A see-through covering lets a tap pass to whatever solid thing is behind it.
  const pick = t.pick(id).onClick;
  const onClick = clear === undefined ? pick : (e: { stopPropagation: () => void; intersections?: { object: THREE.Object3D }[] }) => { if (e.intersections?.every((x) => x.object.userData.clear) ?? true) pick(e); };
  return <mesh geometry={shape} material={m} renderOrder={order} userData={{ clear: clear !== undefined }} {...place} onClick={onClick} />;
}

/** Many small copies of one shape (grains, hairs, crumbs). */
export function Many({ t, id, shape, look, items }: { t: Tools; id: string; shape: THREE.BufferGeometry; look: TissueLook; items: { at: V; size: number; turn?: THREE.Euler }[] }) {
  const m = useMemo(() => makeTissueMaterial({ ao: 0, mottle: 0, ...look }, false), [look]);
  useEffect(() => () => m.dispose(), [m]);
  const colour = t.tone(look.color, id);
  m.color.copy(colour); m.emissive.copy(colour);
  m.emissiveIntensity = t.glow(id);
  const mesh = useMemo(() => {
    const out = new THREE.InstancedMesh(shape, m, items.length);
    const o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(...it.at); o.scale.setScalar(it.size); o.rotation.copy(it.turn ?? new THREE.Euler()); o.updateMatrix(); out.setMatrixAt(i, o.matrix); });
    return out;
  }, [shape, m, items]);
  return <primitive object={mesh} {...t.pick(id)} />;
}

const nothing = () => null;
const MOST = 160;
/** Small glowing beads at the places given, redrawn whenever they change. They are never in the way of a tap. */
export function Beads({ at, colour, size, shape, glow = 0.55, opacity = 1 }: { at: THREE.Vector3[]; colour: string; size: number; shape: THREE.BufferGeometry; glow?: number; opacity?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D();
    m.count = Math.min(at.length, MOST);
    for (let i = 0; i < m.count; i++) { o.position.copy(at[i]!); o.scale.setScalar(size); o.rotation.set(i, i * 2, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [at, size, invalidate]);
  return (
    <instancedMesh ref={ref} args={[shape, undefined, MOST]} raycast={nothing} frustumCulled={false} renderOrder={1}>
      <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={glow} roughness={0.25} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
    </instancedMesh>
  );
}

/* ---------- leaves ---------- */
export interface LeafPlace { from: THREE.Vector3; /** Which way it grows out, round the stem. */ turn: number; /** Length of the blade. */ size: number; lift?: number }

export interface LeafShape {
  /** A point on the blade: `u` along the midrib (0 to 1), `w` across (-1 to 1), `up` above the surface. */
  at: (u: number, w: number, up?: number) => THREE.Vector3;
  blade: THREE.BufferGeometry;
  /** The leaf stalk, from the stem to the blade. */
  stalk: THREE.CatmullRomCurve3;
  /** The midrib followed by its side veins, as lines on the blade. */
  veins: THREE.CatmullRomCurve3[];
}

const half = (u: number) => 0.34 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.015)) ** 0.78 * (1 - u * 0.2);

export function leafShape({ from, turn, size, lift = 0.32 }: LeafPlace): LeafShape {
  const out = v3(Math.cos(turn), 0, Math.sin(turn)), up = v3(0, 1, 0);
  // Young, small leaves have shorter stalks.
  const reach = Math.min(1, size / 1.2);
  const base = from.clone().addScaledVector(out, 0.55 * reach).addScaledVector(up, 0.26 * reach);
  // The blade faces up and towards the viewer, so that its veins can be seen.
  const side = new THREE.Vector3().crossVectors(out, up).normalize();
  if (side.z < 0) side.negate();
  side.multiplyScalar(Math.cos(0.9)).addScaledVector(up, -Math.sin(0.9));
  const face = new THREE.Vector3().crossVectors(side, out).normalize();
  if (face.z < 0) face.negate();
  const at = (u: number, w: number, lifted = 0) => {
    const wide = half(u) * size * (1 + 0.04 * Math.abs(Math.sin(u * 46)) * Math.abs(w) ** 4);
    return base.clone()
      .addScaledVector(out, u * size)
      .addScaledVector(up, (lift * u - 0.42 * u * u) * size)
      .addScaledVector(side, w * wide)
      .addScaledVector(face, lifted + (Math.abs(w) * 0.22 * wide) + noise(u * 5, w * 4, turn) * 0.025 * Math.abs(w));
  };
  const blade = sheet((u, v) => at(u, v * 2 - 1), 70, 22);
  blade.computeVertexNormals();
  const stalk = curve([from.clone(), from.clone().addScaledVector(out, 0.24 * reach).addScaledVector(up, 0.16 * reach), base]);
  const line = (points: [number, number][]) => curve(points.map(([u, w]) => at(u, w, 0.012)));
  const veins = [line([[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [0.96, 0]])];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const u = 0.12 + i * 0.18 + (s > 0 ? 0.03 : 0);
    veins.push(line([[u, 0], [u + 0.07, s * 0.35], [u + 0.15, s * 0.64], [Math.min(0.97, u + 0.24), s * 0.84]]));
  }
  return { at, blade, stalk, veins };
}

let painted: THREE.CanvasTexture | null = null;
/** A leaf's face: mottled green with a midrib, side veins and a fine net, painted once. */
export function leafPicture() {
  if (painted) return painted;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  const img = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const k = 1 + noise(x * 0.04, y * 0.04, 1) * 0.18 + noise(x * 0.15, y * 0.15, 5) * 0.12 + noise(x * 0.4, y * 0.4, 9) * 0.06;
    img.data.set([60 * k, 108 * k, 34 * k, 255], (y * 512 + x) * 4);
  }
  g.putImageData(img, 0, 0);
  g.lineCap = 'round';
  const line = (p: number[], width: number, alpha: number) => {
    g.strokeStyle = `rgba(190, 214, 122, ${alpha})`; g.lineWidth = width; g.beginPath(); g.moveTo(p[0]!, p[1]!); g.quadraticCurveTo(p[2]!, p[3]!, p[4]!, p[5]!); g.stroke();
  };
  line([0, 256, 256, 256, 505, 256], 9, 0.8);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const x = 40 + i * 54, reach = 225 * Math.sin(Math.PI * (0.18 + i * 0.092));
    line([x, 256, x + 55, 256 + s * reach * 0.45, x + 115, 256 + s * reach], 3.6 - i * 0.3, 0.55);
    for (let j = 1; j < 4; j++) line([x + j * 27, 256 + s * reach * j * 0.22, x + j * 27 + 6, 256 + s * (reach * j * 0.22 + 28), x + j * 27 + 38, 256 + s * (reach * j * 0.22 + 40)], 1.3, 0.35);
  }
  painted = new THREE.CanvasTexture(c);
  painted.colorSpace = THREE.SRGBColorSpace; painted.anisotropy = 8;
  return painted;
}

/** The green blade of a leaf, a little see-through so that the tubes inside it show. */
export function Blade({ t, id, shape, opacity = 0.9, tint = '#ffffff' }: { t: Tools; id: string; shape: THREE.BufferGeometry; opacity?: number; tint?: string }) {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ map: leafPicture(), bumpMap: leafPicture(), bumpScale: 1.4, side: THREE.DoubleSide, roughness: 0.56, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color('#c8e890'), transparent: true, depthWrite: false }), []);
  useEffect(() => () => m.dispose(), [m]);
  m.opacity = opacity;
  m.color.set(t.chosen && t.chosen !== id ? '#7c8878' : tint);
  m.emissive.set('#6aa838'); m.emissiveIntensity = t.glow(id) * 0.7;
  return <mesh geometry={shape} material={m} renderOrder={3} {...t.pick(id)} />;
}
