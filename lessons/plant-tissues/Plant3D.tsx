/**
 * A young shoot built in code whose stem lengthens and thickens as `growth.ts` says. Ink rings painted
 * on it at the start move apart where it grows; the growing tissues are the pale, fresh stretches.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic, sheet, tube } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { MERISTEMS, type MeristemId } from './content';
import { Flesh, Many, v3, type V } from './flesh';
import { CUT, NODES, TIP, ZONE, grow, type Garden } from './growth';

const LOOK = {
  stem: { color: '#557c2b', roughness: 0.55, clearcoat: 0.35, sheen: 0.5, sheenColor: '#d8f0a8', rim: 0.35, rimColor: '#cfe890', mottle: 0.6, mottleTint: '#6a7a40' },
  fresh: { color: '#a4c24e', roughness: 0.45, clearcoat: 0.55, rim: 0.45, rimColor: '#f4ffb8', mottle: 0.3 },
  ink: { color: '#16100c', roughness: 0.5, clearcoat: 0.3, rim: 0 },
  wood: { color: '#e6dcae', roughness: 0.6, clearcoat: 0.3, mottle: 0.5, mottleTint: '#b0a470' },
  cambium: { color: '#e8d23e', roughness: 0.35, clearcoat: 0.7, rim: 0.4, rimColor: '#fff6a0' },
  bark: { color: '#9cbc62', roughness: 0.55, clearcoat: 0.3 },
  hair: { color: '#dcebbe', roughness: 0.6, rim: 0.5, rimColor: '#ffffff' },
  soil: { color: '#4a3222', roughness: 0.95, clearcoat: 0.05, sheen: 0.1, rim: 0.05, mottle: 0.8, mottleTint: '#4a3a30' },
  crumb: { color: '#5c4030', roughness: 0.9, clearcoat: 0.05 },
} satisfies Record<string, TissueLook>;

/** How far down the whole plant sits, so that it is centred at its tallest. */
const BASE = -3.1;
const RADIUS = 0.17;
/** The stretch of the lower stem where a window shows what is under the surface. */
const WINDOW: [number, number] = [0.35, 1.05];
const WIDE = 0.95; // half the window, in radians from the front

/* ---------- leaves ---------- */
let veined: THREE.CanvasTexture | null = null;
/** A leaf's face: midrib, side veins and a fine net, painted once. */
function leafPicture() {
  if (veined) return veined;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  const img = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const k = 1 + noise(x * 0.05, y * 0.05, 1) * 0.16 + noise(x * 0.16, y * 0.16, 5) * 0.1;
    img.data.set([62 * k, 112 * k, 36 * k, 255], (y * 512 + x) * 4);
  }
  g.putImageData(img, 0, 0);
  g.lineCap = 'round';
  const line = (path: [number, number, number, number, number, number], width: number, alpha: number) => {
    g.strokeStyle = `rgba(188, 214, 120, ${alpha})`; g.lineWidth = width; g.beginPath(); g.moveTo(path[0], path[1]); g.quadraticCurveTo(path[2], path[3], path[4], path[5]); g.stroke();
  };
  line([0, 256, 256, 256, 505, 256], 11, 0.95);
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const x = 40 + i * 60, reach = 220 * Math.sin(Math.PI * (0.18 + i * 0.105));
    line([x, 256, x + 55, 256 + side * reach * 0.45, x + 115, 256 + side * reach], 4.5 - i * 0.35, 0.7);
    for (let j = 1; j < 4; j++) line([x + j * 27, 256 + side * reach * j * 0.22, x + j * 27 + 6, 256 + side * (reach * j * 0.22 + 28), x + j * 27 + 38, 256 + side * (reach * j * 0.22 + 40)], 1.4, 0.4);
  }
  veined = new THREE.CanvasTexture(c);
  veined.colorSpace = THREE.SRGBColorSpace; veined.anisotropy = 8;
  return veined;
}
/** A blade of unit length along x, folded along the midrib, with a wavy, toothed edge. */
const blade = (() => {
  let made: THREE.BufferGeometry | null = null;
  return () => (made ??= (() => {
    const g = sheet((u, v) => {
      const side = v * 2 - 1, half = 0.36 * Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.01)) ** 0.8 * (1 - u * 0.22) * (1 + 0.045 * Math.abs(Math.sin(u * 48)) * Math.abs(side) ** 4);
      const y = Math.abs(side) * half * 0.34 - u * u * 0.2 + noise(u * 5, side * 4, 2) * 0.028 * Math.abs(side) - 0.012 * Math.exp(-side * side * 90);
      return v3(u, y, side * half);
    }, 80, 24);
    g.computeVertexNormals();
    return g;
  })());
})();

function Leaf({ t, at, turn, lift, size }: { t: Tools; at: V; turn: number; lift: number; size: number }) {
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ map: leafPicture(), bumpMap: leafPicture(), bumpScale: 1.4, side: THREE.DoubleSide, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color('#c8e890') }), []);
  useEffect(() => () => material.dispose(), [material]);
  material.color.set(t.chosen ? '#7c8878' : '#ffffff');
  const stalk = useMemo(() => organic(tube([[0, 0, 0], [0.13, 0.07, 0], [0.28, 0.1, 0]], 0.042, false, 24), { amount: 0.004, scale: 12 }), []);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <group rotation={[0, 0, lift]}>
        <Flesh t={t} id="stem" shape={stalk} look={LOOK.stem} />
        <mesh geometry={blade()} material={material} position={[0.25, 0.1, 0]} rotation={[0.35, 0, 0]} scale={size} />
      </group>
    </group>
  );
}

/* ---------- the stem ---------- */
type Radius = (y: number) => number;
/** A length of stem; `from` and `to` are angles round it, 0 facing the viewer. */
function length(y0: number, y1: number, radius: Radius, from = 0, to = Math.PI * 2, k = 1) {
  const g = sheet((u, v) => {
    const a = from + u * (to - from), y = y0 + (y1 - y0) * v, r = radius(y) * k;
    return v3(Math.sin(a) * r, y, Math.cos(a) * r);
  }, 48, Math.max(2, Math.ceil((y1 - y0) * 24)));
  return organic(g, { amount: 0.006, scale: 6, grain: 14, shade: 0.2 });
}
const flat = (y: number, radius: number) => organic(sheet((u, v) => v3(Math.sin(u * Math.PI * 2) * radius * v, y, Math.cos(u * Math.PI * 2) * radius * v), 48, 8), { amount: 0.008, scale: 10, grain: 20 });
const ball = new THREE.SphereGeometry(1, 14, 10);
const hair = new THREE.ConeGeometry(0.09, 1, 4, 1).translate(0, 0.5, 0);

function Shoot({ t, garden }: { t: Tools; garden: Garden }) {
  const g = grow(garden);
  const top = g.move(garden.cut ? CUT : TIP), end = top + g.tipGrowth;
  const made = useMemo(() => {
    const radius: Radius = (y) => {
      const taper = 1 - 0.4 * Math.min(1, y / Math.max(end, 1)) ** 2;
      const knots = NODES.reduce((s, n) => s + 0.28 * Math.exp(-(((y - g.move(n)) / 0.07) ** 2)), 0);
      return RADIUS * g.girth * taper * (1 + knots);
    };
    // The stem in lengths, each belonging to the tissue that grows there.
    const marks: [number, string][] = [[0, 'stem'], [WINDOW[0], 'window'], [WINDOW[1], 'stem']];
    for (const n of NODES) marks.push([g.move(n), 'intercalary'], [g.move(n + ZONE), 'stem']);
    if (!garden.cut) marks.push([end - 0.34 - g.tipGrowth * 0.35, 'apical']);
    marks.sort((a, b) => a[0] - b[0]);
    const pieces = marks.map(([y, id], i) => ({ y0: y, y1: marks[i + 1]?.[0] ?? end, id })).filter((p) => p.y1 - p.y0 > 0.001)
      .map((p) => ({ id: p.id, shape: p.id === 'window' ? length(p.y0, p.y1, radius, WIDE, Math.PI * 2 - WIDE) : length(p.y0, p.y1, radius) }));
    const floor = length(WINDOW[0], WINDOW[1], radius, -WIDE, WIDE, 0.8);
    // The cut edges of the window: surface tissue, the thin dividing layer, then wood.
    const band = (a: number, k0: number, k1: number) => sheet((u, v) => { const y = WINDOW[0] + (WINDOW[1] - WINDOW[0]) * v, r = radius(y) * (k0 + (k1 - k0) * u); return v3(Math.sin(a) * r, y, Math.cos(a) * r); }, 3, 20);
    const ledge = (y: number, k0: number, k1: number) => sheet((u, v) => { const a = -WIDE + u * WIDE * 2, r = radius(y) * (k0 + (k1 - k0) * v); return v3(Math.sin(a) * r, y, Math.cos(a) * r); }, 40, 2);
    const edges = [
      ...[-WIDE, WIDE].flatMap((a) => [{ shape: band(a, 0.8, 1), look: LOOK.bark }, { shape: band(a, 0.62, 0.8), look: LOOK.cambium }]),
      ...WINDOW.flatMap((y) => [{ shape: ledge(y, 0.8, 1), look: LOOK.bark }]),
    ];
    // Strands of wood seen through the middle of the window.
    const core = length(WINDOW[0], WINDOW[1], radius, -WIDE * 0.5, WIDE * 0.5, 0.84);
    // Ink rings: put on at the start, then carried by the growth.
    const ink: THREE.BufferGeometry[] = [];
    for (let y = 0.2; y < (garden.cut ? CUT : TIP) - 0.25; y += 0.3) {
      if (y > WINDOW[0] - 0.05 && y < WINDOW[1] + 0.05) continue;
      const at = g.move(y);
      ink.push(new THREE.TorusGeometry(radius(at) * 1.025, 0.013, 8, 48).rotateX(Math.PI / 2).translate(0, at, 0));
    }
    const d = dice(14), o = new THREE.Object3D(), up = v3(0, 1, 0);
    const hairs: { at: V; size: number; turn: THREE.Euler }[] = [];
    while (hairs.length < 240) {
      const y = 0.15 + d() * (end - 0.2), a = d() * Math.PI * 2;
      if (y > WINDOW[0] && y < WINDOW[1] && Math.cos(a) > Math.cos(WIDE)) continue;
      o.quaternion.setFromUnitVectors(up, v3(Math.sin(a), 0.5, Math.cos(a)).normalize());
      hairs.push({ at: [Math.sin(a) * radius(y), y, Math.cos(a) * radius(y)], size: 0.03 + d() * 0.055, turn: o.rotation.clone() });
    }
    return { pieces, floor, edges, core, ink, hairs, radius };
    // The model is rebuilt only when the plant itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [garden.weeks, garden.apical, garden.lateral, garden.intercalary, garden.cut]);
  useEffect(() => () => { [...made.pieces, ...made.edges].forEach((p) => p.shape.dispose()); made.ink.forEach((x) => x.dispose()); made.floor.dispose(); made.core.dispose(); }, [made]);
  const on = { apical: garden.apical, intercalary: garden.intercalary, lateral: garden.lateral };
  const stretch = (id: string) => {
    if (id === 'apical' || id === 'intercalary') return { id, look: on[id] ? LOOK.fresh : LOOK.stem, glow: on[id] ? 0.07 : 0 };
    return { id: 'stem', look: LOOK.stem, glow: 0 };
  };
  return (
    <group>
      {made.pieces.map((p, i) => { const s = stretch(p.id); return <Flesh key={i} t={t} id={s.id} shape={p.shape} look={s.look} glow={s.glow} />; })}
      <Flesh t={t} id="lateral" shape={made.floor} look={on.lateral ? LOOK.cambium : LOOK.wood} glow={on.lateral ? 0.08 : 0} />
      <Flesh t={t} id="lateral" shape={made.core} look={LOOK.wood} />
      {made.edges.map((e, i) => <Flesh key={i} t={t} id="lateral" shape={e.shape} look={e.look} />)}
      {made.ink.map((x, i) => <Flesh key={i} t={t} id="stem" shape={x} look={LOOK.ink} />)}
      <Many t={t} id="stem" shape={hair} look={LOOK.hair} items={made.hairs} />
      {NODES.map((n, i) => (
        <group key={n}>
          <Leaf t={t} at={[0, g.move(n) + 0.02, 0]} turn={i ? -0.25 : Math.PI + 0.2} lift={0.32} size={(i ? 1.15 : 1.35) * g.leaf} />
          <Leaf t={t} at={[0, g.move(n) + 0.02, 0]} turn={i ? Math.PI - 0.35 : 0.35} lift={0.4} size={(i ? 0.95 : 1.2) * g.leaf} />
        </group>
      ))}
      {garden.cut ? (
        <group>
          <Flesh t={t} id="stem" shape={flat(end, made.radius(end))} look={LOOK.wood} />
          <Flesh t={t} id="stem" shape={new THREE.TorusGeometry(made.radius(end) * 0.7, 0.018, 8, 40).rotateX(Math.PI / 2).translate(0, end + 0.004, 0)} look={LOOK.bark} />
        </group>
      ) : (
        <group position={[0, end - 0.02, 0]}>
          <Flesh t={t} id="apical" shape={ball} look={LOOK.fresh} glow={on.apical ? 0.1 : 0} scale={[0.1, 0.17, 0.1]} />
          {[0, 1, 2, 3, 4].map((k) => <Leaf key={k} t={t} at={[0, -0.12 + k * 0.025, 0]} turn={k * 2.4} lift={0.8 + k * 0.12} size={0.46 - k * 0.055} />)}
        </group>
      )}
    </group>
  );
}

function Soil({ t }: { t: Tools }) {
  const made = useMemo(() => {
    const mound = organic(sheet((u, v) => { const a = u * Math.PI * 2, r = v * 1.35; return v3(Math.cos(a) * r, 0.14 * (1 - v * v) - 0.04 - 0.22 * v ** 6, Math.sin(a) * r * 0.8); }, 90, 30), { amount: 0.06, scale: 6, grain: 12, shade: 0.7 });
    const d = dice(41);
    const crumbs = Array.from({ length: 220 }, () => { const a = d() * Math.PI * 2, q = Math.sqrt(d()) * 1.25; return { at: [Math.cos(a) * q, 0.13 * (1 - (q / 1.35) ** 2) - 0.03, Math.sin(a) * q * 0.8] as V, size: 0.016 + d() * d() * 0.055, turn: new THREE.Euler(d() * 3, d() * 3, d() * 3) }; });
    return { mound, crumbs, crumb: organic(new THREE.IcosahedronGeometry(1, 1), { amount: 0.35, scale: 1.7 }) };
  }, []);
  return <><Flesh t={t} id="stem" shape={made.mound} look={LOOK.soil} /><Many t={t} id="stem" shape={made.crumb} look={LOOK.crumb} items={made.crumbs} /></>;
}

export function Plant3D({ garden, chosen, onChoose }: { garden: Garden; chosen: string | null; onChoose: (id: string | null) => void }) {
  const g = grow(garden);
  const end = g.move(garden.cut ? CUT : TIP) + g.tipGrowth;
  const anchors: Record<MeristemId, V> = {
    apical: [0.3, BASE + end + (garden.cut ? 0.12 : 0.18), 0.2],
    lateral: [0, BASE + (WINDOW[0] + WINDOW[1]) / 2, 0.45],
    intercalary: [-0.02, BASE + g.move(NODES[1] + ZONE / 2), 0.45],
  };
  return (
    <CodeStage studio parts={MERISTEMS} anchors={anchors} chosen={chosen} onChoose={onChoose} from={[0.1, 0.12, 1]} radius={3.45}
      label="A model of a young plant shoot with ink rings on its stem.">
      {(t) => (
        <group position={[0, BASE, 0]}>
          <Soil t={t} />
          <Shoot t={t} garden={garden} />
        </group>
      )}
    </CodeStage>
  );
}
