/**
 * A bisexual flower cut in half, built in code to look like a living specimen: veined petals, hairy
 * sepals, powdery anthers, a wet stigma, and an ovary cut open to show its ovules. The front half is
 * taken away. With `life`, the same flower shows pollen arriving, tubes growing and seeds forming.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic, sheet, tube } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { PARTS } from './content';
import type { Life, Source } from './pollination';

type V = [number, number, number];
type T = { t: Tools };
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rad = (deg: number) => (deg * Math.PI) / 180;
/** The whole flower is lifted so that it sits in the middle of the picture. */
const LIFT = 0.32;
/** The foot of the flower, round which parts droop and the fruit swells. */
const BASE = -1.15;

/* ---------- painted surfaces ---------- */
type Paint = (g: CanvasRenderingContext2D, w: number, h: number, d: () => number) => void;
function paint(seed: number, draw: Paint, w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h, dice(seed));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const speckle = (g: CanvasRenderingContext2D, w: number, h: number, d: () => number, n: number, colours: string[], size: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colours[Math.floor(d() * colours.length)]!;
    g.beginPath(); g.arc(d() * w, d() * h, 0.4 + d() * size, 0, Math.PI * 2); g.fill();
  }
};
const fade = (g: CanvasRenderingContext2D, h: number, stops: [number, string][]) => {
  // 0 is the foot of the part (bottom of the canvas), 1 its tip.
  const f = g.createLinearGradient(0, h, 0, 0);
  stops.forEach(([at, c]) => f.addColorStop(at, c));
  return f;
};
/** Veins that start at the foot, spread across the blade and fork. */
function veins(g: CanvasRenderingContext2D, w: number, h: number, d: () => number, count: number, colour: string, width: number) {
  g.strokeStyle = colour; g.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const end = ((i + 0.2 + d() * 0.6) / count) * w;
    const from = w / 2 + (end - w / 2) * 0.18;
    const stop = h * (0.02 + d() * 0.22);
    g.lineWidth = width * (0.5 + d());
    g.beginPath(); g.moveTo(from, h);
    g.bezierCurveTo(from + (end - from) * 0.15, h * 0.72, end + (d() - 0.5) * 30, h * 0.42, end + (d() - 0.5) * 26, stop);
    g.stroke();
    g.lineWidth *= 0.5;
    const y = h * (0.3 + d() * 0.4), x = from + (end - from) * 0.6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (d() - 0.5) * 40, y - h * 0.12, x + (d() - 0.5) * 90, y - h * 0.24); g.stroke();
  }
}

const petalPaint: Paint = (g, w, h, d) => {
  g.fillStyle = fade(g, h, [[0, '#5e0b30'], [0.18, '#8f1648'], [0.42, '#c93a72'], [0.75, '#e2699a'], [1, '#f0a3c0']]);
  g.fillRect(0, 0, w, h);
  veins(g, w, h, d, 34, 'rgba(110,8,52,0.30)', 2.6);
  veins(g, w, h, d, 22, 'rgba(255,214,232,0.28)', 1.6);
  speckle(g, w, h, d, 2600, ['rgba(255,230,240,0.10)', 'rgba(90,0,40,0.10)'], 2.2);
};
const sepalPaint: Paint = (g, w, h, d) => {
  g.fillStyle = fade(g, h, [[0, '#6f8f34'], [0.5, '#4f7526'], [1, '#6c8a2e']]);
  g.fillRect(0, 0, w, h);
  veins(g, w, h, d, 18, 'rgba(214,236,150,0.35)', 2.4);
  speckle(g, w, h, d, 3000, ['rgba(225,240,170,0.16)', 'rgba(25,50,8,0.20)'], 2.4);
};
const stalkPaint: Paint = (g, w, h, d) => {
  g.fillStyle = '#577f2c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = d() < 0.5 ? 'rgba(200,226,130,0.18)' : 'rgba(24,48,8,0.22)'; g.fillRect(d() * w, 0, 1 + d() * 5, h); }
  speckle(g, w, h, d, 2200, ['rgba(225,240,170,0.18)', 'rgba(25,50,8,0.18)'], 2);
};
/** The pale, fibrous inside of a cut stalk or style. */
const cutPaint: Paint = (g, w, h, d) => {
  const f = g.createLinearGradient(0, 0, w, 0);
  ([[0, '#7ea23f'], [0.1, '#d3e1a0'], [0.5, '#eef0c4'], [0.9, '#d3e1a0'], [1, '#7ea23f']] as const).forEach(([a, c]) => f.addColorStop(a, c));
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  for (const at of [0.27, 0.73]) { g.fillStyle = 'rgba(120,150,60,0.4)'; g.fillRect(w * at - 7, 0, 14, h); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(120,150,60,0.16)'; g.fillRect(d() * w, 0, 1 + d() * 2, h); }
  speckle(g, w, h, d, 3500, ['rgba(255,255,230,0.35)', 'rgba(110,135,50,0.18)'], 2.6);
};

/* ---------- materials and meshes ---------- */
interface Skin extends Omit<TissueLook, 'color'> { color: string; map?: THREE.Texture; opacity?: number }
function useSkin(skin: Skin, baked: boolean) {
  const material = useMemo(() => {
    const { map, opacity = 1, ...look } = skin;
    const m = makeTissueMaterial({ ao: 0.8, mottle: 0.2, mottleTint: '#b7a89a', ...look }, baked);
    if (map) { m.map = map; m.bumpMap = map; m.bumpScale = 1.4; }
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    return m;
  }, [skin, baked]);
  useEffect(() => () => material.dispose(), [material]);
  return material;
}
/** `wither` browns a part as it dies; `ripe` moves it towards another living colour. */
interface Change { wither?: number; ripe?: { to: string; by: number } }
function shade(m: THREE.MeshPhysicalMaterial, skin: Skin, t: Tools, id: string, { wither = 0, ripe }: Change) {
  const base = new THREE.Color(skin.color);
  if (ripe) base.lerp(new THREE.Color(ripe.to), ripe.by);
  if (wither) base.lerp(new THREE.Color('#6b4a2c'), wither);
  m.color.copy(t.tone(`#${base.getHexString()}`, id));
  // A chosen painted part glows in its own colour rather than turning white.
  m.emissive.set(skin.map ? (skin.sheenColor ?? '#ffffff') : `#${base.getHexString()}`);
  m.emissiveIntensity = t.glow(id) * (skin.map ? 0.55 : 1);
}

function Flesh({ t, id, shape, skin, order = 0, wither, ripe, ...place }: T & Change & { id: string; shape: THREE.BufferGeometry; skin: Skin; order?: number; position?: V; rotation?: V; scale?: V | number }) {
  const material = useSkin(skin, !!shape.getAttribute('_tissue'));
  shade(material, skin, t, id, { wither, ripe });
  return <mesh geometry={shape} material={material} renderOrder={order} {...place} {...t.pick(id)} />;
}

interface Item { at: V; size: V | number; turn?: THREE.Euler }
function Many({ t, id, shape, skin, items, wither, ripe }: T & Change & { id: string; shape: THREE.BufferGeometry; skin: Skin; items: Item[] }) {
  const material = useSkin(skin, false);
  shade(material, skin, t, id, { wither, ripe });
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(shape, material, items.length);
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.at);
      if (typeof it.size === 'number') o.scale.setScalar(it.size); else o.scale.set(...it.size);
      o.rotation.copy(it.turn ?? new THREE.Euler()); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    return m;
  }, [shape, material, items]);
  return <primitive object={mesh} {...t.pick(id)} />;
}

const ball = new THREE.SphereGeometry(1, 12, 9);
const hair = new THREE.CylinderGeometry(0.12, 1, 1, 5).translate(0, 0.5, 0);
/** Turns a thing that points up so that it points along `n`. */
const along = (n: THREE.Vector3) => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), n.clone().normalize()));

/* ---------- looks ---------- */
const petalSkin = (map: THREE.Texture): Skin => ({ color: '#ffffff', map, roughness: 0.52, clearcoat: 0.18, clearcoatRoughness: 0.5, sheen: 0.7, sheenColor: '#ff9cc4', rim: 0.7, rimColor: '#ffb0d0', mottle: 0.28, mottleTint: '#c89ab0' });
const sepalSkin = (map: THREE.Texture): Skin => ({ color: '#ffffff', map, roughness: 0.62, clearcoat: 0.15, sheen: 0.5, sheenColor: '#cfe59a', rim: 0.45, rimColor: '#d9f29a', mottle: 0.3, mottleTint: '#8a9a60' });
const SKIN = {
  cutPetal: { color: '#d9719c', roughness: 0.5, clearcoat: 0.3, rim: 0.3, rimColor: '#ffd6e4' },
  cutSepal: { color: '#c3d683', roughness: 0.55, clearcoat: 0.25, rim: 0.25, rimColor: '#eaffb0' },
  hair: { color: '#e4efc4', roughness: 0.4, clearcoat: 0.2, rim: 0.3, rimColor: '#ffffff', opacity: 0.8 },
  filament: { color: '#efe4cf', roughness: 0.34, clearcoat: 0.6, rim: 0.5, rimColor: '#fff2c8', mottle: 0.35 },
  anther: { color: '#d99a16', roughness: 0.55, clearcoat: 0.2, rim: 0.3, rimColor: '#ffd860', mottle: 0.5, mottleTint: '#a8752a' },
  powder: { color: '#f4c02c', roughness: 0.75, clearcoat: 0.05, rim: 0.25, rimColor: '#ffe89a' },
  stigma: { color: '#a8b83c', roughness: 0.22, clearcoat: 0.95, clearcoatRoughness: 0.15, rim: 0.4, rimColor: '#efff9a', mottle: 0.4 },
  style: { color: '#a9c458', roughness: 0.36, clearcoat: 0.55, rim: 0.45, rimColor: '#e6ff9e', mottle: 0.35 },
  ovary: { color: '#6f9a2e', roughness: 0.42, clearcoat: 0.55, sheen: 0.3, sheenColor: '#d6efa0', rim: 0.4, rimColor: '#cdee7a', mottle: 0.55, mottleTint: '#6f8a30' },
  wall: { color: '#c9dc8e', roughness: 0.5, clearcoat: 0.4, rim: 0.2, rimColor: '#f0ffc0', mottle: 0.6, mottleTint: '#9ab060' },
  hollow: { color: '#587a2c', roughness: 0.6, clearcoat: 0.45, rim: 0.2, rimColor: '#c4e070', mottle: 0.45 },
  placenta: { color: '#d8e2a4', roughness: 0.45, clearcoat: 0.45, rim: 0.3, rimColor: '#f8ffd0', mottle: 0.4 },
  ovule: { color: '#f2e9c9', roughness: 0.3, clearcoat: 0.8, rim: 0.5, rimColor: '#fff8d8', mottle: 0.25, mottleTint: '#c8b890' },
  egg: { color: '#d9a55a', roughness: 0.35, clearcoat: 0.7, rim: 0.3, rimColor: '#ffd9a0' },
} satisfies Record<string, Skin>;

/* ---------- petals and sepals: curved blades round the middle ---------- */
interface Blade {
  /** The way it faces, in degrees round from the front: 180 is the back. */
  turn: number;
  /** Which side of the midrib survives the cut: -1 or 1 for a halved blade, 0 for a whole one. */
  half: number;
}
function bladePoint(spine: THREE.CatmullRomCurve3, turn: number, width: (t: number) => number, cup: number, ruffle: number, s: number, t: number) {
  const a = rad(turn), p = spine.getPoint(t), w = width(t), seed = turn * 0.13;
  const wave = noise(t * 5 + seed, s * 4, seed) * ruffle * t * (0.25 + s * s);
  const out = p.x + cup * s * s * w + wave * 0.6;
  const up = p.y + cup * s * s * w * 0.35 + wave + noise(s * 9 + seed, t * 2, 1) * 0.02 * t;
  const side = s * w * (1 + noise(t * 11, seed, 3) * 0.045 * t);
  return v3(Math.sin(a) * out + Math.cos(a) * side, up, Math.cos(a) * out - Math.sin(a) * side);
}

const PETAL_SPINE = new THREE.CatmullRomCurve3([v3(0.36, -1.12, 0), v3(0.98, -0.72, 0), v3(1.5, 0.12, 0), v3(2.02, 1.0, 0), v3(2.82, 1.5, 0)]);
const petalWidth = (t: number) => (0.16 + 1.2 * Math.sin(Math.min(1, t / 0.74) * (Math.PI / 2)) ** 1.4) * (t > 0.74 ? Math.sqrt(Math.max(0, 1 - ((t - 0.74) / 0.262) ** 2)) : 1);
const PETALS: (Blade & { lift: number })[] = [
  { turn: 180, half: 0, lift: 0.02 }, { turn: 134, half: 0, lift: -0.05 }, { turn: 226, half: 0, lift: -0.05 },
  { turn: 90, half: 1, lift: 0.01 }, { turn: 270, half: -1, lift: 0.01 },
];
const SEPAL_SPINE = new THREE.CatmullRomCurve3([v3(0.38, -1.34, 0), v3(1.02, -1.28, 0), v3(1.62, -0.98, 0), v3(2.06, -0.42, 0), v3(2.5, -0.22, 0)]);
const sepalWidth = (t: number) => 0.46 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) ** 0.8 * (1 - t ** 6);
const SEPALS: Blade[] = [{ turn: 90, half: 1 }, { turn: 270, half: -1 }, { turn: 128, half: 0 }, { turn: 232, half: 0 }, { turn: 180, half: 0 }];

function bladeShapes(spine: THREE.CatmullRomCurve3, width: (t: number) => number, b: Blade, cup: number, ruffle: number, lift: number) {
  const s = (u: number) => (b.half === 0 ? u * 2 - 1 : b.half > 0 ? u : u - 1);
  const face = sheet((u, v) => bladePoint(spine, b.turn, width, cup, ruffle, s(u), v).add(v3(0, lift, 0)), b.half ? 36 : 64, 60);
  // The painted midrib stays in the middle of the whole blade, also when half is cut away.
  const uv = face.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, (s(uv.getX(i)) + 1) / 2);
  const edge = b.half ? tube(Array.from({ length: 30 }, (_, i) => bladePoint(spine, b.turn, width, cup, ruffle, 0, (i / 29) * 0.985).add(v3(0, lift, 0)).toArray() as V), 0.017, false, 80) : null;
  return { face: organic(face, { amount: 0.012, scale: 3.2, grain: 5, shade: 0.4, seed: b.turn }), edge };
}

function Blades({ t, id, shapes, skin, cut, droop = 0, wither = 0 }: T & { id: string; shapes: { turn: number; face: THREE.BufferGeometry; edge: THREE.BufferGeometry | null }[]; skin: Skin; cut: Skin; droop?: number; wither?: number }) {
  return (
    <>
      {shapes.map((s) => {
        // Droop swings a blade down and out round its foot.
        const a = rad(s.turn), axis = v3(Math.cos(a), 0, -Math.sin(a)), foot = v3(Math.sin(a) * 0.4, BASE, Math.cos(a) * 0.4);
        const q = new THREE.Quaternion().setFromAxisAngle(axis, droop * 1.45);
        const at = foot.clone().sub(foot.clone().applyQuaternion(q));
        return (
          <group key={s.turn} position={at} quaternion={q}>
            <Flesh t={t} id={id} shape={s.face} skin={skin} wither={wither} />
            {s.edge && <Flesh t={t} id={id} shape={s.edge} skin={cut} wither={wither} />}
          </group>
        );
      })}
    </>
  );
}

function Corolla({ t, droop, wither }: T & { droop: number; wither: number }) {
  const skin = useMemo(() => petalSkin(paint(3, petalPaint)), []);
  const shapes = useMemo(() => PETALS.map((p) => ({ turn: p.turn, ...bladeShapes(PETAL_SPINE, petalWidth, p, 0.2, 0.17, p.lift) })), []);
  return <Blades t={t} id="petal" shapes={shapes} skin={skin} cut={SKIN.cutPetal} droop={droop} wither={wither} />;
}

function Calyx({ t }: T) {
  const skin = useMemo(() => sepalSkin(paint(8, sepalPaint)), []);
  const { shapes, hairs } = useMemo(() => {
    const d = dice(12), hairs: Item[] = [];
    const shapes = SEPALS.map((b) => ({ turn: b.turn, ...bladeShapes(SEPAL_SPINE, sepalWidth, b, 0.28, 0.04, 0) }));
    for (const b of SEPALS) for (let i = 0; i < 130; i++) {
      const s = b.half === 0 ? d() * 2 - 1 : d() * b.half, v = 0.08 + d() * 0.86;
      const p = bladePoint(SEPAL_SPINE, b.turn, sepalWidth, 0.28, 0.04, s, v), a = rad(b.turn);
      const n = v3(Math.sin(a) * 0.7 + (d() - 0.5) * 0.5, -0.75, Math.cos(a) * 0.7 + (d() - 0.5) * 0.5);
      hairs.push({ at: p.toArray() as V, size: [0.007, 0.06 + d() * 0.07, 0.007], turn: along(n) });
    }
    return { shapes, hairs };
  }, []);
  return (
    <>
      <Blades t={t} id="sepal" shapes={shapes} skin={skin} cut={SKIN.cutSepal} />
      <Many t={t} id="sepal" shape={hair} skin={SKIN.hair} items={hairs} />
    </>
  );
}

/* ---------- the stalk and the swelling that carries the parts, cut in half ---------- */
const BACK: [number, number] = [Math.PI / 2, Math.PI];
const halfLathe = (r: (y: number) => number, y0: number, y1: number, steps = 60) =>
  new THREE.LatheGeometry(Array.from({ length: steps + 1 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / steps; return new THREE.Vector2(r(y), y); }), 48, ...BACK);
/** The flat face left by the cut, between two outlines (x as a function of height). */
const cutFace = (from: (y: number) => number, to: (y: number) => number, y0: number, y1: number, z = 0) =>
  sheet((u, v) => { const y = y0 + (y1 - y0) * v; return v3(from(y) + (to(y) - from(y)) * u, y, z); }, 20, 70);
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/** Radius of stalk and receptacle: narrow below, widening to carry the flower. */
const stalkR = (y: number) => 0.17 + 0.46 * smooth(-1.85, -1.28, y) - 0.22 * smooth(-1.22, -1.06, y);
function Stalk() {
  const maps = useMemo(() => ({ skin: paint(21, stalkPaint, 256, 512), cut: paint(22, cutPaint, 256, 512) }), []);
  const skins = useMemo(() => ({
    outer: { color: '#ffffff', map: maps.skin, roughness: 0.6, clearcoat: 0.2, sheen: 0.4, sheenColor: '#cfe59a', rim: 0.35, rimColor: '#d9f29a' } satisfies Skin,
    face: { color: '#ffffff', map: maps.cut, roughness: 0.55, clearcoat: 0.35, rim: 0.1 } satisfies Skin,
  }), [maps]);
  const shapes = useMemo(() => ({
    outer: organic(halfLathe(stalkR, -2.7, -1.06), { amount: 0.018, scale: 4, grain: 9 }),
    face: organic(cutFace((y) => -stalkR(y), stalkR, -2.7, -1.06), { amount: 0, grain: 8 }),
  }), []);
  const still: Tools = { chosen: null, tone: (c) => new THREE.Color(c), glow: () => 0, pick: () => ({ onClick: () => {} }) };
  return (
    <>
      <Flesh t={still} id="stalk" shape={shapes.outer} skin={skins.outer} />
      <Flesh t={still} id="stalk" shape={shapes.face} skin={skins.face} />
    </>
  );
}

/* ---------- stamens ---------- */
const STAMENS = [-94, -123, -152, 152, 123, 94].map((turn, i) => {
  const a = rad(turn), out = (r: number, y: number) => v3(Math.sin(a) * r, y, Math.cos(a) * r);
  // Spread so that no anther stands in front of the stigma.
  const reach = [1.2, 1.08, 1.16, 1.16, 1.08, 1.2][i]!, high = [1.05, 1.4, 1.68, 1.68, 1.4, 1.05][i]!;
  return { turn, points: [out(0.42, -1.14), out(0.74, -0.55), out(0.76, 0.25), out(reach * 0.9, high - 0.45), out(reach, high)] };
});
const ANTHER_ITEMS = (seed: number) => {
  const d = dice(seed);
  return Array.from({ length: 150 }, () => {
    const side = d() < 0.5 ? -1 : 1, a = d() * Math.PI * 2, y = d() * 2 - 1, q = Math.sqrt(1 - y * y);
    return { at: [side * 0.072 + Math.cos(a) * q * 0.088, y * 0.215, Math.sin(a) * q * 0.098] as V, size: 0.014 + d() * 0.013 };
  });
};
function Androecium({ t, droop, wither }: T & { droop: number; wither: number }) {
  const stamens = useMemo(() => STAMENS.map((s, i) => {
    const lobe = new THREE.SphereGeometry(1, 28, 22);
    lobe.scale(0.082, 0.215, 0.092);
    return {
      ...s,
      stalk: organic(tube(s.points.map((p) => p.toArray() as V), 0.036, false, 90), { amount: 0.004, scale: 8, grain: 14 }),
      lobe: organic(lobe, { amount: 0.008, scale: 12, grain: 30, seed: i }),
      powder: ANTHER_ITEMS(30 + i),
      tip: s.points[4]!,
    };
  }), []);
  return (
    <>
      {stamens.map((s) => {
        const a = rad(s.turn), axis = v3(Math.cos(a), 0, -Math.sin(a)), foot = s.points[0]!;
        const q = new THREE.Quaternion().setFromAxisAngle(axis, droop * 1.7);
        return (
          <group key={s.turn} position={foot.clone().sub(foot.clone().applyQuaternion(q))} quaternion={q}>
            <Flesh t={t} id="stamen" shape={s.stalk} skin={SKIN.filament} wither={wither} />
            <group position={s.tip.toArray() as V} rotation={[0, a, Math.sin(a) * -0.3]}>
              {[-0.072, 0.072].map((x) => <Flesh key={x} t={t} id="anther" shape={s.lobe} skin={SKIN.anther} position={[x, 0, 0]} wither={wither} />)}
              <Many t={t} id="anther" shape={ball} skin={SKIN.powder} items={s.powder} wither={wither} />
            </group>
          </group>
        );
      })}
    </>
  );
}

/* ---------- the pistil: stigma, style and an ovary cut open ---------- */
const STYLE: [number, number] = [0.02, 1.58];
const styleR = (y: number) => 0.105 + 0.1 * (1 - smooth(0.0, 0.42, y)) + 0.035 * smooth(1.35, 1.58, y);
const OVARY: [number, number] = [BASE - 0.03, 0.1];
const ovaryR = (y: number) => {
  const belly = 0.74 * Math.sqrt(Math.max(0, 1 - ((y + 0.6) / 0.66) ** 2));
  return Math.max(belly, y > -0.3 ? 0.205 + 0.12 * (1 - smooth(-0.1, 0.1, y)) : 0.3);
};
const ROOM = { y: -0.56, h: 0.5, w: 0.57 };
const roomR = (y: number) => ROOM.w * Math.sqrt(Math.max(0, 1 - ((y - ROOM.y) / ROOM.h) ** 2));
/** The six ovules: three on each side of the middle stalk. */
export const OVULES = [-1, 1].flatMap((side) => [0.27, 0.0, -0.27].map((dy, i) => ({
  side, at: [side * (i === 1 ? 0.28 : 0.235), ROOM.y + dy, -0.06] as V, tilt: side * [0.45, 0, -0.45][i]!,
})));

function Pistil({ t, grown, wither }: T & { grown: number; wither: number }) {
  const cut = useMemo(() => ({ color: '#ffffff', map: paint(40, cutPaint, 128, 512), roughness: 0.5, clearcoat: 0.45, rim: 0.12 }) satisfies Skin, []);
  const s = useMemo(() => {
    const hollow = halfLathe(roomR, ROOM.y - ROOM.h, ROOM.y + ROOM.h);
    const knob = (r: number, seed: number) => organic(new THREE.SphereGeometry(r, 44, 32), { amount: r * 0.09, scale: 9, grain: 22, seed });
    const d = dice(51), bumps: Item[] = [];
    const lobes: [V, number][] = [[[0, 1.7, 0], 0.185], [[-0.15, 1.64, -0.03], 0.13], [[0.15, 1.64, -0.03], 0.13]];
    for (const [c, r] of lobes) for (let i = 0; i < 110; i++) {
      const y = d() * 1.35 - 0.35, a = d() * Math.PI * 2, q = Math.sqrt(1 - Math.min(1, y * y));
      const n = v3(Math.cos(a) * q, y, Math.sin(a) * q);
      bumps.push({ at: [c[0] + n.x * r * 0.97, c[1] + n.y * r * 0.97, c[2] + n.z * r * 0.97], size: [0.012, 0.025 + d() * 0.03, 0.012], turn: along(n) });
    }
    return {
      style: organic(halfLathe(styleR, ...STYLE), { amount: 0.006, scale: 7, grain: 12 }),
      styleFace: organic(cutFace((y) => -styleR(y), styleR, ...STYLE), { amount: 0, grain: 10 }),
      knobs: lobes.map(([c, r], i) => ({ at: c, shape: knob(r, i) })),
      bumps,
      outer: organic(halfLathe(ovaryR, ...OVARY, 90), { amount: 0.014, scale: 5, grain: 9 }),
      hollow: organic(hollow, { amount: 0.012, scale: 6, grain: 10, seed: 6 }),
      faces: [-1, 1].map((side) => organic(cutFace((y) => side * roomR(y), (y) => side * ovaryR(y), ...OVARY), { amount: 0.004, scale: 8, grain: 11, seed: side + 3 })),
      // Where there is no room inside, the two sides of the cut meet.
      placenta: organic(tube([[0, ROOM.y - ROOM.h + 0.03, -0.14], [0.012, ROOM.y - 0.15, -0.12], [-0.012, ROOM.y + 0.18, -0.12], [0, ROOM.y + ROOM.h - 0.03, -0.14]], 0.055, false, 60), { amount: 0.012, scale: 11, grain: 18 }),
      cords: OVULES.map((o) => organic(tube([[0, o.at[1] - 0.03, -0.12], [o.side * 0.08, o.at[1] - 0.01, -0.09], [o.at[0] - o.side * 0.08, o.at[1], -0.07]], 0.02, false, 20), { amount: 0.003, scale: 14, grain: 20 })),
      ovule: organic(new THREE.SphereGeometry(1, 40, 28).scale(0.15, 0.106, 0.112), { amount: 0.006, scale: 9, grain: 18 }),
    };
  }, []);
  // The ovary swells round its foot into a fruit; the style and stigma shrivel.
  const swell: V = [1 + 0.75 * grown, 1 + 0.55 * grown, 1 + 0.75 * grown];
  const foot = OVARY[0];
  const top = foot + (STYLE[0] - foot) * swell[1];
  const shrink = 1 - 0.78 * grown;
  const ripe = { to: '#8a9a24', by: grown };
  return (
    <>
      <group position={[0, foot * (1 - swell[1]), 0]} scale={swell}>
        <Flesh t={t} id="ovary" shape={s.outer} skin={SKIN.ovary} ripe={ripe} />
        <Flesh t={t} id="ovary" shape={s.hollow} skin={SKIN.hollow} />
        {s.faces.map((g, i) => <Flesh key={i} t={t} id="ovary" shape={g} skin={SKIN.wall} />)}
        <Flesh t={t} id="ovary" shape={s.placenta} skin={SKIN.placenta} />
        {s.cords.map((g, i) => <Flesh key={i} t={t} id="ovule" shape={g} skin={SKIN.placenta} />)}
        {OVULES.map((o, i) => (
          <group key={i} position={o.at} rotation={[0, 0, o.tilt]} scale={1 + 0.14 * grown}>
            <Flesh t={t} id="ovule" shape={s.ovule} skin={SKIN.ovule} ripe={{ to: '#6a3d1c', by: grown }} />
            {grown < 0.4 && <mesh geometry={ball} position={[o.side * 0.025, 0, 0.1]} scale={[0.036, 0.03, 0.022]} {...t.pick('ovule')}><meshStandardMaterial color={t.tone(SKIN.egg.color, 'ovule')} roughness={0.35} emissive={SKIN.egg.color} emissiveIntensity={t.glow('ovule')} /></mesh>}
          </group>
        ))}
      </group>
      <group position={[0, top - STYLE[0] * shrink, 0]} scale={[1 - 0.5 * grown, shrink, 1 - 0.5 * grown]}>
        <Flesh t={t} id="style" shape={s.style} skin={SKIN.style} wither={wither} />
        <Flesh t={t} id="style" shape={s.styleFace} skin={cut} wither={wither} />
        {s.knobs.map((k, i) => <Flesh key={i} t={t} id="stigma" shape={k.shape} skin={SKIN.stigma} position={k.at} wither={wither} />)}
        <Many t={t} id="stigma" shape={hair} skin={{ ...SKIN.stigma, color: '#c3d255' }} items={s.bumps} wither={wither} />
      </group>
    </>
  );
}

/* ---------- pollen, tubes and the joining of cells ---------- */
/** One tube for each ovule: from a grain on the stigma, down the cut face of the style, to the ovule. */
const TUBES = OVULES.map((o, i) => {
  const lane = (i - 2.5) * 0.024;
  const grain: V = [(i - 2.5) * 0.075, 1.875 - Math.abs(i - 2.5) * 0.03, 0.08];
  const end: V = [o.at[0] - o.side * 0.02, o.at[1] + 0.03, 0.085];
  const curve = new THREE.CatmullRomCurve3([
    v3(...grain), v3(lane * 2.2, 1.68, 0.2), v3(lane, 1.35, 0.15), v3(lane, 0.75, 0.13), v3(lane, 0.2, 0.2),
    v3(lane * 1.6, ROOM.y + ROOM.h - 0.03, 0.09), v3(o.side * 0.09, Math.max(end[1], ROOM.y) + 0.08, 0.1), v3(...end),
  ]);
  return { grain, end, curve };
});
/** Where pollen from another flower comes into the picture. */
const FAR = v3(3.4, 1.85, 0.6);

function Pollen({ source, arrive, grow, fertilised, grown }: { source: Source; arrive: number; grow: number; fertilised: boolean; grown: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const tubes = useMemo(() => TUBES.map((u) => new THREE.TubeGeometry(u.curve, 120, 0.011, 8)), []);
  const grain = useMemo(() => organic(new THREE.SphereGeometry(0.058, 20, 16), { amount: 0.008, scale: 40, grain: 60 }), []);
  tubes.forEach((g) => g.setDrawRange(0, Math.round(grow * 120) * 8 * 6));
  useEffect(() => invalidate(), [grow, arrive, fertilised, grown, source, invalidate]);
  if (source === 'none' || arrive <= 0) return null;
  const shown = grown < 0.35;
  return (
    <>
      {TUBES.map((u, i) => {
        const to = v3(...u.grain);
        // Grains set off one after another and rise in an arc from the anthers, or come from outside.
        const k = Math.min(1, Math.max(0, arrive * 1.5 - i * 0.1));
        const from = source === 'self' ? STAMENS[i % 2 ? 3 : 2]!.points[4]!.clone().add(v3(0, 0.12, 0.05)) : FAR.clone().add(v3((i % 3) * 0.28, (i % 2) * 0.3, 0));
        const mid = from.clone().lerp(to, 0.5).add(v3(0, source === 'self' ? 0.7 : 0.35, 0.35));
        const at = new THREE.QuadraticBezierCurve3(from, mid, to).getPoint(k);
        const tip = u.curve.getPointAt(Math.min(1, grow));
        return (
          <group key={i}>
            {shown && k > 0 && (
              <mesh geometry={grain} position={at}><meshStandardMaterial color="#ffcf2e" emissive="#ff9d00" emissiveIntensity={0.45} roughness={0.6} /></mesh>
            )}
            {shown && grow > 0 && <mesh geometry={tubes[i]}><meshStandardMaterial color="#ffe27a" emissive="#e8a400" emissiveIntensity={0.5} roughness={0.4} /></mesh>}
            {/* The male cell travelling at the tip of the tube. */}
            {shown && grow > 0.05 && !fertilised && <mesh geometry={ball} position={tip} scale={0.028}><meshStandardMaterial color="#ffffff" emissive="#7fd8ff" emissiveIntensity={1.2} /></mesh>}
            {/* The joined cell (zygote), marked in a colour of its own. */}
            {shown && fertilised && <mesh geometry={ball} position={u.end} scale={0.045}><meshStandardMaterial color="#d8f4ff" emissive="#35b8ff" emissiveIntensity={1.1} /></mesh>}
          </group>
        );
      })}
    </>
  );
}

function Flower({ t, source, life }: T & { source: Source; life: Life | null }) {
  const q = life?.fruit ?? 0;
  const wither = smooth(0, 0.55, q), droop = smooth(0.1, 0.75, q), gone = q > 0.8;
  return (
    <group position={[0, LIFT, 0]}>
      <Stalk />
      <Calyx t={t} />
      {!gone && <Corolla t={t} droop={droop} wither={wither} />}
      {!gone && <Androecium t={t} droop={droop} wither={wither} />}
      <Pistil t={t} grown={smooth(0.1, 1, q)} wither={wither} />
      {life && <Pollen source={source} arrive={life.arrive} grow={life.tube} fertilised={life.fertilised} grown={q} />}
    </group>
  );
}

const up = (x: number, y: number, z: number): V => [x, y + LIFT, z];
const side = (spine: THREE.CatmullRomCurve3, turn: number, width: (t: number) => number, cup: number, ruffle: number, s: number, t: number) => {
  const p = bladePoint(spine, turn, width, cup, ruffle, s, t);
  return up(p.x, p.y, p.z);
};
const ANCHORS: Record<string, V> = {
  sepal: side(SEPAL_SPINE, 270, sepalWidth, 0.28, 0.04, -0.15, 0.74),
  petal: side(PETAL_SPINE, 226, petalWidth, 0.2, 0.17, 0.5, 0.88),
  stamen: up(...(new THREE.CatmullRomCurve3(STAMENS[5]!.points).getPoint(0.55).toArray() as V)),
  anther: up(...(STAMENS[4]!.points[4]!.toArray() as V)),
  stigma: up(0, 1.82, 0.16),
  style: up(0, 0.78, 0.14),
  ovary: up(-0.55, -0.9, 0.08),
  ovule: up(OVULES[4]!.at[0], OVULES[4]!.at[1], 0.12),
};

export function Flower3D({ chosen, onChoose, process, label, children }: { chosen: string | null; onChoose: (id: string | null) => void; process?: { source: Source; life: Life }; label: string; children?: ReactNode }) {
  return (
    <CodeStage studio parts={process ? [] : PARTS} anchors={ANCHORS} chosen={chosen} onChoose={onChoose}
      from={[0.1, 0.24, 1]} radius={2.72} label={label}>
      {(t) => <><Flower t={process ? { ...t, pick: () => ({ onClick: () => {} }) } : t} source={process?.source ?? 'none'} life={process?.life ?? null} />{children}</>}
    </CodeStage>
  );
}
