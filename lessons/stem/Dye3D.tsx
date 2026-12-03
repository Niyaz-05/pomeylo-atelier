/**
 * The red water test as a 3D model: a pale leafy twig stands in a glass of red water. Its xylem fills with
 * colour from the bottom up, then the leaf veins; a slice beside it shows the stem cut at the yellow ring.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { DYE_PARTS, type DyeId } from './content';
import { dye, redAt } from './paths';
import { Blade, Flesh, curve, leafShape, taper, v3, type LeafPlace, type V } from './parts3d';

const LOOK = {
  skin: { color: '#c3d98a', roughness: 0.4, clearcoat: 0.65, sheen: 0.4, rim: 0.5, rimColor: '#f2ffcc', mottle: 0.35, mottleTint: '#a8b878' },
  tube: { color: '#eef0d2', roughness: 0.45, clearcoat: 0.5, rim: 0.3, rimColor: '#ffffff', mottle: 0.2 },
  red: { color: '#d4143c', roughness: 0.35, clearcoat: 0.65, rim: 0.35, rimColor: '#ff7a90', mottle: 0.2 },
  food: { color: '#a878c4', roughness: 0.45, clearcoat: 0.5, rim: 0.3, rimColor: '#ecd6ff', mottle: 0.3, mottleTint: '#8a70a0' },
  ring: { color: '#ffd24a', roughness: 0.35, clearcoat: 0.7, rim: 0.2 },
} satisfies Record<string, TissueLook>;

const BOTTOM = -2.05, TALL = 4.0, MIDDLE = -0.95;
const axis = (y: number) => v3(MIDDLE + 0.06 * Math.sin(y * 1.1), y, 0);
/** The height of a fraction of the way up the stem. */
const height = (c: number) => BOTTOM + TALL * c;
const radius = (y: number) => 0.23 - 0.09 * ((y - BOTTOM) / TALL);
const BUNDLES = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 + 0.3);
const LEAVES: LeafPlace[] = [
  { from: axis(0.65), turn: Math.PI + 0.15, size: 1.0, lift: 0.4 },
  { from: axis(1.35), turn: -0.2, size: 0.9, lift: 0.45 },
  { from: axis(1.93), turn: Math.PI - 0.5, size: 0.75, lift: 0.65 },
  { from: axis(1.93), turn: 0.35, size: 0.62, lift: 0.8 },
];
const strand = (a: number, r: number) => curve(Array.from({ length: 12 }, (_, i) => {
  const y = BOTTOM + (TALL * i) / 11;
  return axis(y).add(v3(Math.cos(a) * radius(y) * r, 0, Math.sin(a) * radius(y) * r));
}));

let kept: ReturnType<typeof build> | null = null;
const made = () => (kept ??= build());
function build() {
  const leaves = LEAVES.map((l) => leafShape(l));
  const skin = taper(curve(Array.from({ length: 14 }, (_, i) => axis(BOTTOM + (TALL * i) / 13))), (u) => radius(height(u)), 100, 30, 0.004);
  const caps = [0, 1].map((e) => new THREE.CircleGeometry(radius(height(e)) * 0.98, 30).rotateX(-Math.PI / 2).translate(axis(height(e)).x, height(e), 0));
  const xylem = BUNDLES.map((a) => taper(strand(a, 0.5), () => 0.026, 120, 8, 0.001));
  const red = BUNDLES.map((a) => taper(strand(a, 0.5), () => 0.033, 120, 8, 0.001));
  const food = BUNDLES.map((a) => taper(strand(a, 0.8), () => 0.017, 90, 8, 0.001));
  const stalks = leaves.map((l) => taper(l.stalk, (u) => 0.065 - 0.032 * u, 24, 14));
  const veins = (thick: number) => leaves.flatMap((leaf, i) => {
    const from = LEAVES[i]!.from.y, a = LEAVES[i]!.turn;
    const rib = curve([axis(from - 0.25).add(v3(Math.cos(a) * radius(from) * 0.5, 0, Math.sin(a) * radius(from) * 0.5)), leaf.stalk.getPointAt(0.25), leaf.stalk.getPointAt(0.7), ...[0, 0.2, 0.4, 0.6, 0.8, 0.94].map((u) => leaf.at(u, 0, 0.018))]);
    return [taper(rib, (u) => (0.022 - 0.016 * u) * thick, 60, 8, 0.001), ...leaf.veins.slice(1).map((v) => taper(v, (u) => (0.01 - 0.007 * u) * thick, 24, 6, 0.001))];
  });
  return { leaves, skin, caps, xylem, red, food, stalks, pale: veins(1), stained: veins(1.35) };
}

/** Draws only the first part of a tube, from its start. */
function Filled({ t, id, shape, amount }: { t: Tools; id: DyeId; shape: THREE.BufferGeometry; amount: number }) {
  const part = useMemo(() => shape.clone(), [shape]);
  useEffect(() => () => part.dispose(), [part]);
  const faces = part.index!.count / 3;
  const round = shape.userData.round as number;
  part.setDrawRange(0, Math.floor((faces / round) * amount) * round * 3);
  return amount > 0.005 ? <Flesh t={t} id={id} shape={part} look={LOOK.red} glow={0.22} /> : null;
}
/** How many faces make one step along a tube made with `round` sides. */
const stepped = (g: THREE.BufferGeometry, round: number) => { g.userData.round = round * 2; return g; };

/** The cut face of the stem, painted: surface, many thin-walled cells, and a ring of bundles. */
function slicePicture(red: boolean) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  const d = dice(23);
  const dot = (x: number, y: number, r: number, fill: string, line = 'rgba(96,128,62,0.55)', wide = 1.6) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = wide; g.strokeStyle = line; g.stroke(); };
  g.fillStyle = '#d9e8ac'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 34; row++) for (let col = 0; col < 34; col++) {
    const x = col * 16 + (row % 2) * 8 + (d() - 0.5) * 7, y = row * 15 + (d() - 0.5) * 7, k = noise(x * 0.03, y * 0.03, 2);
    dot(x, y, 7 + d() * 4, `rgb(${222 + k * 14}, ${236 + k * 10}, ${180 + k * 20})`);
  }
  for (let i = 0; i < 150; i++) { const a = (i / 150) * Math.PI * 2; dot(256 + Math.cos(a) * 243, 256 + Math.sin(a) * 243, 7, '#9fbf5e', '#55732a', 2); }
  for (const a of BUNDLES) {
    const at = (r: number, side = 0) => [256 + Math.cos(a) * r - Math.sin(a) * side, 256 + Math.sin(a) * r + Math.cos(a) * side] as const;
    for (let i = 0; i < 26; i++) { const [x, y] = at(188 + (d() - 0.5) * 34, (d() - 0.5) * 56); dot(x, y, 5 + d() * 3, '#c49bda', '#6c4a86'); }
    for (let i = 0; i < 16; i++) {
      const [x, y] = at(138 + (i % 4) * 13 + (d() - 0.5) * 6, (Math.floor(i / 4) - 1.5) * 14 + (d() - 0.5) * 5), r = 5.5 + (i % 4) * 1.4;
      dot(x, y, r, red ? '#c80f36' : '#fbfbec', red ? '#7c0620' : '#7d8a48', 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const SLICE: V = [1.35, -0.55, 0];
const WIDE = 0.8;

function Slice({ t, red }: { t: Tools; red: boolean }) {
  const slice = useMemo(() => {
    const faces = [slicePicture(false), slicePicture(true)].map((map) => new THREE.MeshPhysicalMaterial({ map, bumpMap: map, bumpScale: 1.2, roughness: 0.45, clearcoat: 0.5, emissive: new THREE.Color('#ffffff'), emissiveMap: map, emissiveIntensity: 0.12 }));
    const side = new THREE.MeshPhysicalMaterial({ color: '#8fae52', roughness: 0.5, clearcoat: 0.4 });
    return { faces, side };
  }, []);
  useEffect(() => () => { slice.faces.forEach((m) => { m.map!.dispose(); m.dispose(); }); slice.side.dispose(); }, [slice]);
  const face = slice.faces[red ? 1 : 0]!;
  const dim = !!t.chosen && t.chosen !== 'slice' && t.chosen !== 'xylem' && t.chosen !== 'phloem';
  for (const m of slice.faces) m.color.set(dim ? '#6e786c' : '#ffffff');
  return (
    <group position={SLICE} rotation={[-0.12, -0.18, 0]} {...t.pick('slice')}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={slice.side}><cylinderGeometry args={[WIDE, WIDE, 0.22, 60, 1, true]} /></mesh>
      <mesh position={[0, 0, 0.11]} material={face}><circleGeometry args={[WIDE, 60]} /></mesh>
    </group>
  );
}

function Glass({ t }: { t: Tools }) {
  const dim = !!t.chosen && t.chosen !== 'water';
  return (
    <group position={[MIDDLE, 0, 0]}>
      <mesh position={[0, -1.72, 0]} renderOrder={4} {...t.pick('water')}>
        <cylinderGeometry args={[0.66, 0.66, 1.1, 48]} />
        <meshPhysicalMaterial color="#d8143e" transparent opacity={dim ? 0.24 : 0.46} depthWrite={false} roughness={0.08} clearcoat={1} emissive="#7c0620" emissiveIntensity={t.chosen === 'water' ? 0.9 : 0.35} />
      </mesh>
      <mesh position={[0, -1.52, 0]} renderOrder={5} raycast={() => null}>
        <cylinderGeometry args={[0.71, 0.71, 1.58, 48, 1, true]} />
        <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.14} depthWrite={false} roughness={0.02} clearcoat={1} side={THREE.DoubleSide} envMapIntensity={3} />
      </mesh>
      {([[-0.73, 0.022], [-2.32, 0.03]] as const).map(([y, w]) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <torusGeometry args={[0.71, w, 10, 64]} />
          <meshPhysicalMaterial color="#dcefff" transparent opacity={0.75} roughness={0.05} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

function Twig({ t, time, cut }: { t: Tools; time: number; cut: number }) {
  const m = made();
  const s = dye(time), red = redAt(time, cut);
  const at = height(cut);
  const link = useMemo(() => taper(curve([axis(at).add(v3(radius(at) + 0.06, 0, 0)), v3(0.05, at * 0.7 + SLICE[1] * 0.3, 0.05), v3(SLICE[0] - WIDE * 0.92, SLICE[1] + 0.34, 0.1)]), () => 0.012, 40, 6, 0), [at]);
  useEffect(() => () => link.dispose(), [link]);
  return (
    <group>
      {m.xylem.map((g, i) => <Flesh key={`x${i}`} t={t} id="xylem" shape={g} look={LOOK.tube} />)}
      {m.red.map((g, i) => <Filled key={`r${i}`} t={t} id="xylem" shape={stepped(g, 8)} amount={s.rise} />)}
      {m.food.map((g, i) => <Flesh key={`f${i}`} t={t} id="phloem" shape={g} look={LOOK.food} />)}
      {m.pale.map((g, i) => <Flesh key={`v${i}`} t={t} id="leaf" shape={g} look={LOOK.tube} />)}
      {m.stained.map((g, i) => <Filled key={`s${i}`} t={t} id="leaf" shape={stepped(g, i % 9 ? 6 : 8)} amount={s.leaves} />)}
      <Flesh t={t} id="xylem" shape={m.skin} look={LOOK.skin} clear={0.18} order={2} />
      {m.caps.map((g, i) => <Flesh key={i} t={t} id="xylem" shape={g} look={LOOK.skin} />)}
      {m.stalks.map((g, i) => <Flesh key={i} t={t} id="leaf" shape={g} look={LOOK.skin} clear={0.25} order={2} />)}
      {m.leaves.map((l, i) => <Blade key={i} t={t} id="leaf" shape={l.blade} opacity={0.78} tint={new THREE.Color('#ffffff').lerp(new THREE.Color('#ffb0a0'), s.leaves * 0.55).getStyle()} />)}
      <mesh position={[axis(at).x, at, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <torusGeometry args={[radius(at) + 0.04, 0.028, 10, 48]} />
        <meshStandardMaterial color={LOOK.ring.color} emissive={LOOK.ring.color} emissiveIntensity={0.7} />
      </mesh>
      <Flesh t={t} id="slice" shape={link} look={LOOK.ring} glow={0.5} />
      <Slice t={t} red={red} />
      <Glass t={t} />
    </group>
  );
}

/** The whole scene sits this much lower than the figures it is built with, so that the top leaves have room. */
const DOWN = 0.2;
function anchors(): Record<DyeId, V> {
  const leaf = made().leaves[0]!.at(0.62, 0.5, 0.06);
  const places: Record<DyeId, V> = {
    leaf: [leaf.x, leaf.y, leaf.z],
    xylem: [MIDDLE - 0.42, -0.38, 0.2],
    phloem: [MIDDLE + 0.4, 0.12, 0.2],
    slice: [SLICE[0] + 0.55, SLICE[1] + 0.7, 0.2],
    water: [MIDDLE - 0.45, -1.75, 0.72],
  };
  return Object.fromEntries(Object.entries(places).map(([id, [x, y, z]]) => [id, [x, y - DOWN, z]])) as Record<DyeId, V>;
}

export function Dye3D({ time, cut, chosen, onChoose }: { time: number; cut: number; chosen: string | null; onChoose: (id: string | null) => void }) {
  const places = useMemo(anchors, []);
  return (
    <CodeStage studio parts={DYE_PARTS} anchors={places} chosen={chosen} onChoose={onChoose} from={[0.04, 0.14, 1]} radius={2.9}
      label="A model of a leafy twig standing in red water, with a slice of its stem beside it.">
      {(t) => <group position={[0, -DOWN, 0]}><Twig t={t} time={time} cut={cut} /></group>}
    </CodeStage>
  );
}
