/**
 * A young root growing in soil, built in code: the soil is cut open, and a wedge is cut out of the root so
 * that its inner tissues show on two lengthwise faces and on the slice across the top. The same scene shows
 * water moving from the soil into the root hairs and up the xylem.
 */
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { along } from '../../src/engine/clock';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, sheet } from '../../src/engine/three/organic';
import { makeTissueMaterial } from '../../src/engine/three/tissue';
import { usePhone } from '../../src/engine/ui/parts';
import { PARTS } from './content';
import { CODES, code, paintFace, paintSkin, paintSlice, type Painted } from './paint';
import { GAP, TIP, TOP, ZONE, makeHairs, place, radius, sway, waterPaths, type RootId, type V } from './root';
import type { Flow, Settings } from './water';

const v3 = (p: V) => new THREE.Vector3(...p);
/** From one cut face round the back to the other. */
const around = (u: number) => GAP[1] + u * (360 - (GAP[1] - GAP[0]));
const heightAt = (v: number) => TOP - v * (TOP - TIP);

/* ---------- the root ---------- */

function slice() {
  const g = sheet((u, v) => {
    const p = place(radius(TOP) * v, around(u), TOP + (1 - v * v) * 0.04 + noise(Math.sin((around(u) * Math.PI) / 180) * v * 6, v * 5, 2) * 0.016);
    return v3(p);
  }, 180, 30);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), a = (around(u) * Math.PI) / 180;
    uv.setXY(i, 0.5 + (Math.sin(a) * v) / 2, 0.5 - (Math.cos(a) * v) / 2);
  }
  g.computeVertexNormals();
  return g;
}
function wall(at: (u: number, v: number) => THREE.Vector3, across: number, up: number) {
  const g = sheet(at, across, up), uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  g.computeVertexNormals();
  return g;
}
const face = (deg: number) => wall((u, v) => v3(place(u * radius(heightAt(v)), deg, heightAt(v))), 24, 240);
const skin = () => wall((u, v) => v3(place(radius(heightAt(v)), around(u), heightAt(v))), 160, 220);

/* The painting takes a moment, so it is done once and kept. */
let kept: { slice: Painted; left: Painted; right: Painted; skin: Painted } | null = null;
const pictures = () => (kept ??= { slice: paintSlice(), left: paintFace('left'), right: paintFace('right'), skin: paintSkin() });

/** A moist, painted tissue surface which can light one tissue and dim the rest. */
function surface(p: Painted, bump: number) {
  const map = new THREE.CanvasTexture(p.colour);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(p.height);
  bumpMap.anisotropy = 4;
  const ids = new THREE.DataTexture(p.ids, p.w, p.h, THREE.RedFormat, THREE.UnsignedByteType);
  ids.needsUpdate = true;
  const chosen = { value: 0 }, other = { value: 0 };
  const material = new THREE.MeshPhysicalMaterial({ map, bumpMap, bumpScale: bump, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.32, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.14 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uIds: { value: ids }, uChosen: chosen, uOther: other });
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uIds; uniform float uChosen; uniform float uOther;')
      .replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'float tid = floor(texture2D(uIds, vec2(vMapUv.x, 1.0 - vMapUv.y)).r * 255.0 + 0.5);',
        'float lit = uChosen > 0.5 && abs(tid - uChosen) < 0.5 ? 1.0 : 0.0;',
        'float dim = max(uOther, uChosen > 0.5 ? 1.0 - lit : 0.0);',
        'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.035, 0.025), dim * 0.76);',
      ].join('\n'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = totalEmissiveRadiance * (1.0 - dim) + diffuseColor.rgb * lit * 0.22;');
  };
  material.customProgramCacheKey = () => 'root-surface';
  return { material, chosen, other, dispose: () => { map.dispose(); bumpMap.dispose(); ids.dispose(); material.dispose(); } };
}

/** The part tapped at a point of a painted surface. */
function partAt(p: Painted, uv: THREE.Vector2): RootId | null {
  const x = Math.min(p.w - 1, Math.max(0, Math.floor(uv.x * p.w))), y = Math.min(p.h - 1, Math.max(0, Math.floor((1 - uv.y) * p.h)));
  return CODES[p.ids[y * p.w + x]!] ?? null;
}

function Root({ t }: { t: Tools }) {
  const made = useMemo(() => {
    const p = pictures();
    return [
      { p: p.slice, shape: slice(), bump: 1.8 },
      { p: p.left, shape: face(GAP[0]), bump: 1.6 },
      { p: p.right, shape: face(GAP[1]), bump: 1.6 },
      { p: p.skin, shape: skin(), bump: 1.3 },
    ].map((x) => ({ ...x, s: surface(x.p, x.bump) }));
  }, []);
  useEffect(() => () => made.forEach((m) => { m.s.dispose(); m.shape.dispose(); }), [made]);
  const chosen = code(t.chosen);
  made.forEach((m) => { m.s.chosen.value = chosen; m.s.other.value = t.chosen && !chosen ? 1 : 0; });
  const tap = (p: Painted) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6 || !e.uv) return;
    const part = partAt(p, e.uv);
    if (part) t.pick(part).onClick(e);
  };
  return <>{made.map((m, i) => <mesh key={i} geometry={m.shape} material={m.s.material} onClick={tap(m.p)} />)}</>;
}

/* ---------- root hairs ---------- */

/** A thin tube that narrows to a rounded point. */
function strand(points: V[], thick: number) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3));
  const g = new THREE.TubeGeometry(curve, 14, thick, 5, false);
  const p = g.getAttribute('position'), c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= 14; i++) {
    curve.getPointAt(i / 14, c);
    const narrow = i === 14 ? 0.15 : 1.5 - 0.95 * Math.min(1, (i / 14) * 3) * 0.7 - 0.25 * (i / 14);
    for (let j = 0; j <= 5; j++) {
      const k = i * 6 + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(narrow).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
const HAIR_LOOK = { color: '#f4f0df', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: '#ffffff', rim: 0.6, rimColor: '#ffffff', mottle: 0, ao: 0 };

function Hairs({ t }: { t: Tools }) {
  const shape = useMemo(() => {
    const d = dice(8);
    const strands = makeHairs().map((h) => strand(h.points, 0.0085 + d() * 0.006));
    const all = mergeGeometries(strands);
    strands.forEach((s) => s.dispose());
    return all;
  }, []);
  const material = useMemo(() => {
    const m = makeTissueMaterial(HAIR_LOOK, false);
    m.transparent = true; m.opacity = 0.86;
    return m;
  }, []);
  useEffect(() => () => { shape.dispose(); material.dispose(); }, [shape, material]);
  material.color.copy(t.tone(HAIR_LOOK.color, 'hair'));
  material.emissive.copy(t.tone(HAIR_LOOK.color, 'hair'));
  material.emissiveIntensity = t.chosen === 'hair' ? 0.4 : 0.1;
  material.opacity = t.chosen && t.chosen !== 'hair' ? 0.35 : 0.86;
  return <mesh geometry={shape} material={material} {...t.pick('hair')} />;
}

/* ---------- soil ---------- */

const SOIL = { x: 3.75, bottom: -3.65, back: -1.75, front: 0.55 };

/** A rough crumb of earth, with darker hollows. */
function crumb(seed: number, detail: number) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.getAttribute('position');
  const colour = new Float32Array(p.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const big = noise(v.x * 1.4 + seed, v.y * 1.4, v.z * 1.4), small = noise(v.x * 3.6, v.y * 3.6 + seed, v.z * 3.6), fine = noise(v.x * 8, v.y * 8, v.z * 8 + seed);
    v.multiplyScalar(1 + big * 0.36 + small * 0.2 + fine * 0.08);
    p.setXYZ(i, v.x, v.y, v.z);
    const light = Math.max(0.35, 0.92 + big * 0.25 + small * 0.4 + fine * 0.5);
    colour.set([light * (1 + fine * 0.12), light, light * (1 - fine * 0.1)], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  g.computeVertexNormals();
  return g;
}

interface Bit { at: V; size: number; turn: V; colour: string; flat?: number }

/** Whether a lump of soil of this size would hide or run into the root. */
function inTheWay([x, y, z]: V, size: number) {
  if (y > ZONE.soilTop + 0.2) return true;
  const r = radius(Math.max(TIP + 0.08, Math.min(TOP, y)));
  const dx = Math.abs(x - sway(y)), near = Math.hypot(dx, z);
  if (y > TIP - 0.2 && near < r + size * 0.85) return true;
  // Nothing in front of the root, and room for the hairs beside it.
  const hairs = y > ZONE.hairLow - 0.1 && y < ZONE.hairHigh + 0.2;
  if (y > TIP - 0.25 && z > -0.2 && dx < r + size + (hairs ? 0.42 : 0.08)) return true;
  return y > TIP - 0.2 && z > -0.75 && dx < r + size * 0.6 + (hairs ? 0.16 : 0);
}

function makeSoil() {
  const d = dice(23);
  const crumbs: Bit[] = [], stones: Bit[] = [];
  const browns = ['#4a3224', '#3a271d', '#5a3f2c', '#2f2019', '#654a33', '#433026', '#523528'];
  const step = 0.27;
  [0.28, -0.22, -0.78, -1.4].forEach((z, layer) => {
    for (let y = SOIL.bottom; y < ZONE.soilTop; y += step) for (let x = -SOIL.x; x < SOIL.x; x += step) {
      const at: V = [x + (d() - 0.5) * step, y + (d() - 0.5) * step, z + (d() - 0.5) * 0.36];
      const size = 0.11 + d() * d() * 0.17 + (layer === 3 ? 0.07 : 0);
      // The edges of the block are ragged.
      const edge = Math.max(Math.abs(at[0]) - (SOIL.x - 0.35), SOIL.bottom + 0.35 - at[1]);
      if (edge > 0 && d() < edge * 1.8) continue;
      if (at[1] > ZONE.soilTop - 0.22 + noise(at[0] * 1.6, z * 2, 1) * 0.2) continue;
      if (inTheWay(at, size)) continue;
      crumbs.push({ at, size, turn: [d() * 6, d() * 6, d() * 6], colour: browns[Math.floor(d() * browns.length)]!, flat: 0.7 + d() * 0.3 });
    }
  });
  // Fine grains between the crumbs, and a few pebbles and sand grains.
  while (crumbs.length < 3600) {
    const at: V = [(d() * 2 - 1) * (SOIL.x - 0.15), SOIL.bottom + 0.2 + d() * (ZONE.soilTop - SOIL.bottom - 0.3), SOIL.back + 0.2 + d() * (SOIL.front - SOIL.back - 0.1)];
    const size = 0.03 + d() * 0.055;
    if (!inTheWay(at, size)) crumbs.push({ at, size, turn: [d() * 6, d() * 6, d() * 6], colour: browns[Math.floor(d() * browns.length)]!, flat: 1 });
  }
  const grit = ['#e6dccb', '#d9c9a8', '#b98a55', '#cdb9a0', '#8f7a66'];
  while (stones.length < 130) {
    const at: V = [(d() * 2 - 1) * (SOIL.x - 0.25), SOIL.bottom + 0.3 + d() * (ZONE.soilTop - SOIL.bottom - 0.5), 0.1 + d() * 0.42];
    const size = 0.025 + d() * d() * d() * 0.14;
    if (!inTheWay(at, size)) stones.push({ at, size, turn: [d() * 6, d() * 6, d() * 6], colour: grit[Math.floor(d() * grit.length)]!, flat: 0.6 + d() * 0.35 });
  }
  // Drops of water, resting on the front crumbs; those near the root come first.
  const drops = crumbs.filter((c) => c.at[2] > -0.05 && c.size > 0.085)
    .map((c) => ({ c, key: Math.abs(c.at[0]) * 0.45 + d() * 2.2 })).sort((a, b) => a.key - b.key).slice(0, 220)
    .map(({ c }): Bit => ({ at: [c.at[0] + (d() - 0.5) * c.size, c.at[1] + (d() - 0.3) * c.size, c.at[2] + c.size * 0.92], size: c.size * (0.22 + d() * 0.24), turn: [0, 0, (d() - 0.5) * 1.2], colour: '#ffffff', flat: 0.6 }));
  return { crumbs, stones, drops };
}
let ground: ReturnType<typeof makeSoil> | null = null;
export const soil = () => (ground ??= makeSoil());

/** One drop that is always there, for the number of "Soil water" to point at. */
const BIG_DROP: Bit = { at: [2.05, 0.05, 0.62], size: 0.15, turn: [0, 0, -0.3], colour: '#ffffff', flat: 0.7 };

function Bits({ bits, shape, material, count = bits.length, onClick }: { bits: Bit[]; shape: THREE.BufferGeometry; material: THREE.Material; count?: number; onClick?: (e: ThreeEvent<MouseEvent>) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const m = mesh.current!, o = new THREE.Object3D(), c = new THREE.Color();
    bits.forEach((b, i) => {
      o.position.set(...b.at); o.rotation.set(...b.turn); o.scale.set(b.size, b.size * (b.flat ?? 1), b.size * (b.flat ? 0.55 + b.flat * 0.45 : 1)); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(b.colour));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    invalidate();
  }, [bits, invalidate]);
  useLayoutEffect(() => { mesh.current!.count = count; invalidate(); }, [count, invalidate]);
  return <instancedMesh ref={mesh} args={[shape, material, bits.length]} onClick={onClick} />;
}

/** Grainy bumps for the surface of earth and stone. */
function gritTexture() {
  const size = 128, data = new Uint8Array(size * size * 4), d = dice(51);
  for (let i = 0; i < size * size; i++) {
    const v = 128 + noise((i % size) * 0.22, Math.floor(i / size) * 0.22, 4) * 70 + (d() - 0.5) * 100;
    data.set([v, v, v, 255], i * 4);
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** `wet` is how much water the soil holds, 0 to 1. `t` is given on the model whose parts can be chosen. */
function Soil({ t, wet }: { t?: Tools; wet: number }) {
  const made = useMemo(() => {
    const bump = gritTexture();
    const earth = new THREE.MeshStandardMaterial({ vertexColors: true, bumpMap: bump, bumpScale: 3, roughness: 0.85 });
    const stone = new THREE.MeshPhysicalMaterial({ vertexColors: true, bumpMap: bump, bumpScale: 1, roughness: 0.4, clearcoat: 0.4 });
    const water = new THREE.MeshPhysicalMaterial({ color: '#a9d8f7', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.45, depthWrite: false, emissive: '#2a6f9e', emissiveIntensity: 0.15 });
    return { bump, earth, stone, water, big: crumb(4, 2), small: crumb(9, 1), pebble: crumb(2, 1), drop: new THREE.SphereGeometry(1, 20, 14), data: soil() };
  }, []);
  useEffect(() => () => { for (const x of [made.bump, made.earth, made.stone, made.water, made.big, made.small, made.pebble, made.drop]) x.dispose(); }, [made]);
  const sets = useMemo(() => {
    const of = (from: number, to: number) => made.data.crumbs.filter((c) => c.size >= from && c.size < to);
    return [{ bits: of(0.095, 9), shape: made.big }, { bits: of(0, 0.095), shape: made.small }];
  }, [made]);
  const dim = t?.chosen && t.chosen !== 'water' ? 0.45 : 1;
  // Damp earth is darker and shines a little.
  made.earth.color.setScalar((1.5 - wet * 0.55) * dim);
  made.earth.roughness = 0.95 - wet * 0.35;
  made.stone.color.setScalar((1.05 - wet * 0.2) * dim);
  const lit = t?.chosen === 'water';
  made.water.opacity = lit ? 0.9 : t?.chosen ? 0.15 : 0.45;
  made.water.emissiveIntensity = lit ? 0.9 : 0.15;
  const pick = t?.pick('water').onClick;
  return (
    <group>
      {sets.map((s, i) => <Bits key={i} bits={s.bits} shape={s.shape} material={made.earth} />)}
      <Bits bits={made.data.stones} shape={made.pebble} material={made.stone} />
      <Bits bits={made.data.drops} shape={made.drop} material={made.water} count={Math.round(made.data.drops.length * wet)} onClick={pick} />
      {t && <Bits bits={[BIG_DROP]} shape={made.drop} material={made.water} onClick={pick} />}
      {/* Dark earth behind the crumbs, kept well inside their ragged edges. */}
      <mesh position={[0, (SOIL.bottom + 0.35 + ZONE.soilTop - 0.85) / 2, SOIL.back - 0.15]}>
        <planeGeometry args={[SOIL.x * 2 - 0.9, ZONE.soilTop - 0.85 - SOIL.bottom - 0.35]} />
        <meshBasicMaterial color="#120c08" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- the model with named parts ---------- */

const ANCHORS: Record<RootId, V> = {
  hair: place(radius(1.05) + 0.62, -80, 1.15),
  epidermis: place(radius(-0.35) * 1.02, 74, -0.4),
  cortex: place(radius(1.5) * 0.68, GAP[0] + 2, 1.55),
  xylem: place(radius(0.35) * 0.2, GAP[0] + 5, 0.4),
  phloem: place(radius(0.95) * 0.25, GAP[1] - 5, 0.95),
  meristem: place(radius(TIP + 1.02) * 0.45, GAP[1] - 4, TIP + 1.02),
  cap: place(radius(TIP + 0.2) * 0.45, GAP[0] + 4, TIP + 0.18),
  water: [BIG_DROP.at[0], BIG_DROP.at[1], BIG_DROP.at[2] + 0.2],
};

export function Root3D({ chosen, onChoose }: { chosen: string | null; onChoose: (id: string | null) => void }) {
  const phone = usePhone();
  return (
    <CodeStage studio parts={PARTS} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0.04, 0.52, 1]} radius={phone ? 3.05 : 3.45}
      label="A model of a young root in soil, cut open to show its root hairs and inner tissues.">
      {(t) => <><Soil t={t} wet={0.55} /><Root t={t} /><Hairs t={t} /></>}
    </CodeStage>
  );
}

/* ---------- water on the move ---------- */

const PER_PATH = 16;
const noTools: Tools = { chosen: null, tone: (c) => new THREE.Color(c), glow: () => 0, pick: () => ({ onClick: () => {} }) };

function Drops({ settings, flow, travelled }: { settings: Settings; flow: Flow; travelled: number }) {
  const paths = useMemo(() => waterPaths(), []);
  const made = useMemo(() => ({
    ball: new THREE.SphereGeometry(1, 16, 12),
    water: new THREE.MeshPhysicalMaterial({ color: '#2f9dff', emissive: '#1675e0', emissiveIntensity: 0.75, roughness: 0.1, clearcoat: 1 }),
    mineral: new THREE.MeshStandardMaterial({ color: '#ffc021', emissive: '#d98500', emissiveIntensity: 0.8, roughness: 0.4 }),
  }), []);
  useEffect(() => () => { made.ball.dispose(); made.water.dispose(); made.mineral.dispose(); }, [made]);
  const water = useRef<THREE.InstancedMesh>(null), mineral = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const move = (mesh: THREE.InstancedMesh, each: number, offset: number, size: number) => {
      let n = 0;
      paths.forEach((path, i) => {
        for (let k = 0; k < each; k++) {
          const u = (((travelled * 0.11 + (k + offset) / each + i * (offset ? 0.311 : 0.137)) % 1) + 1) % 1;
          const [x, y, z] = along(path, u) as V;
          o.position.set(x, y + offset * 0.1, z + offset * 0.12);
          o.scale.setScalar(size * Math.min(1, u * 12, (1 - u) * 12));
          o.updateMatrix(); mesh.setMatrixAt(n++, o.matrix);
        }
      });
      mesh.instanceMatrix.needsUpdate = true; mesh.count = n;
    };
    // More water moving means more drops on every path.
    move(water.current!, flow.total < 0.01 ? 0 : Math.max(2, Math.round(flow.total * PER_PATH)), 0, 0.052);
    move(mineral.current!, settings.minerals && flow.total >= 0.01 ? 3 : 0, 0.37, 0.04);
    invalidate();
  }, [paths, travelled, flow.total, settings.minerals, invalidate]);
  const most = paths.length * PER_PATH;
  return (
    <>
      <instancedMesh ref={water} args={[made.ball, made.water, most]} frustumCulled={false} renderOrder={3} />
      <instancedMesh ref={mineral} args={[made.ball, made.mineral, most]} frustumCulled={false} renderOrder={3} />
    </>
  );
}

const nothing = () => {};

export function Water3D({ settings, flow, travelled }: { settings: Settings; flow: Flow; /** How far the drops have moved. */ travelled: number }) {
  return (
    <CodeStage studio parts={[]} anchors={{}} chosen={null} onChoose={nothing} from={[0.03, 0.16, 1]} radius={2.35}
      label="A model of a root in soil, with water moving into the root hairs and up the xylem.">
      {() => (
        <group position={[0, -0.85, 0]}>
          <Soil wet={settings.soil} />
          <Root t={noTools} />
          <Hairs t={noTools} />
          <Drops settings={settings} flow={flow} travelled={travelled} />
        </group>
      )}
    </CodeStage>
  );
}
