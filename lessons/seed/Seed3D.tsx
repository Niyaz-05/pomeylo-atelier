/**
 * A soaked bean seed built in code to look like a close-up photograph: whole, or split into its two
 * halves with the young plant (embryo) lying on one of them.
 *
 * Each half is drawn lying flat in its own coordinates: long axis x, the hollow edge of the bean
 * towards +y, the flat inner face at z = 0 and the rounded back towards -z.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { noise, organic, sheet, type Rough } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { OPENED, WHOLE } from './content';

type V = [number, number, number];
type T = { t: Tools };
type Paint = (p: THREE.Vector3, u: number, v: number) => THREE.Color;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Half-width and half-height of the opened and whole views, in model units. */
export const HALF = { opened: [2.95, 2.05], whole: [2.1, 1.5] } as const;

/* ---------- the shape of a bean ---------- */
const LONG = 1.72, ACROSS = 1.02, THICK = 0.62;
/** The edge of the bean at angle `a`: a kidney shape, hollow along +y. */
function edge(a: number): [number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  const x = LONG * Math.sign(c) * Math.abs(c) ** 0.86;
  let y = ACROSS * Math.sign(s) * Math.abs(s) ** 0.86;
  y += 0.34 * ((x / LONG) ** 2 - 0.45);
  y -= 0.13 * Math.max(0, s) * Math.exp(-((x / (0.45 * LONG)) ** 2));
  return [x, y];
}
/** A rounded back (side -1) or front (side +1), `grow` times the size of the bean. */
const dome = (side: 1 | -1, grow: number, deep: number) => sheet((u, v) => {
  const [x, y] = edge(u * Math.PI * 2), r = Math.sin((v * Math.PI) / 2);
  return v3(x * r * grow, y * r * grow, side * deep * Math.max(0, 1 - r ** 2.3) ** 0.55);
}, 150, 44);

/** Closes the shading seam where a roughened sheet's two ends meet. */
function seam(g: THREE.BufferGeometry, across: number, up: number) {
  const n = g.getAttribute('normal');
  for (let j = 0; j <= up; j++) {
    const a = j * (across + 1), b = a + across;
    const m = v3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z);
  }
  return g;
}

/** Roughens a shape and paints a colour on every point of it. */
function living(g: THREE.BufferGeometry, r: Rough, paint: Paint) {
  organic(g, r);
  const p = g.getAttribute('position'), uv = g.getAttribute('uv'), colours = new Float32Array(p.count * 3), at = v3(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    at.fromBufferAttribute(p, i);
    const c = paint(at, uv?.getX(i) ?? 0, uv?.getY(i) ?? 0);
    colours.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return g;
}

/** Fine pits and grains, so that surfaces catch the light like real tissue. Drawn once, then shared. */
let grains: HTMLCanvasElement | undefined;
function drawGrains() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  let s = 7;
  const d = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 2600; i++) {
    const x = d() * 256, y = d() * 256, r = 0.8 + d() * 2.2, shade = d() < 0.6 ? 70 : 175;
    const spot = g.createRadialGradient(x, y, 0, x, y, r);
    spot.addColorStop(0, `rgba(${shade},${shade},${shade},0.75)`); spot.addColorStop(1, `rgba(${shade},${shade},${shade},0)`);
    g.fillStyle = spot; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}
function grainTexture(repeatX: number, repeatY: number) {
  const t = new THREE.CanvasTexture((grains ??= drawGrains()));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  return t;
}

/** One mesh of living material belonging to a part: lit when chosen, faded when another is. */
function Flesh({ t, id, shape, look, grain = 0, repeat = [8, 5] }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; /** Depth of the fine surface grain. */ grain?: number; repeat?: [number, number] }) {
  const [rx, ry] = repeat;
  // Every mesh carries the grain map, even at depth 0, so that one shader serves all and the page opens sooner.
  const texture = useMemo(() => grainTexture(rx, ry), [rx, ry]);
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.8, mottle: 0.25, ...look }, true);
    m.vertexColors = true;
    m.bumpMap = texture; m.bumpScale = grain;
    return m;
  }, [look, texture, grain]);
  useEffect(() => () => { material.dispose(); texture.dispose(); }, [material, texture]);
  // The colour is painted on the points; the material's own colour only fades or lights it.
  material.color.copy(t.tone('#ffffff', id));
  material.emissive.set(look.color);
  material.emissiveIntensity = t.glow(id) * 0.6;
  return <mesh geometry={shape} material={material} {...t.pick(id)} />;
}

/* ---------- looks ---------- */
const LOOK = {
  coat: { color: '#8a3524', roughness: 0.32, clearcoat: 0.75, clearcoatRoughness: 0.22, sheen: 0.15, sheenColor: '#ffb7a0', rim: 0.18, rimColor: '#ff7a55', mottle: 0.2, mottleTint: '#8a5a50' },
  lining: { color: '#c9a173', roughness: 0.6, clearcoat: 0.3, sheen: 0.3, sheenColor: '#ffe7c4', rim: 0.15, rimColor: '#ffd29a' },
  flesh: { color: '#e6d59c', roughness: 0.56, clearcoat: 0.22, clearcoatRoughness: 0.45, sheen: 0.25, sheenColor: '#fff6cf', rim: 0.12, rimColor: '#ffe9a8', mottle: 0.16, mottleTint: '#c8b480' },
  radicle: { color: '#efe3b4', roughness: 0.38, clearcoat: 0.55, rim: 0.3, rimColor: '#fff1b8', mottle: 0.1, mottleTint: '#d6c58a' },
  leaf: { color: '#d3d27c', roughness: 0.42, clearcoat: 0.45, rim: 0.28, rimColor: '#f4ffae', mottle: 0.15, mottleTint: '#a9b060' },
  scar: { color: '#e9ddbf', roughness: 0.65, clearcoat: 0.15, rim: 0.12, rimColor: '#fff0cc' },
} satisfies Record<string, TissueLook>;

const mix = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));
/** A mottled red-brown bean skin with fine darker flecks. */
const skin: Paint = (p) => {
  const broad = noise(p.x * 1.3, p.y * 1.3, p.z * 1.3);
  const fleck = noise(p.x * 11 + 3, p.y * 11, p.z * 11);
  const c = mix('#8d3323', '#5c1d16', 0.5 + broad * 0.9);
  c.lerp(new THREE.Color('#c0724a'), clamp((fleck - 0.25) * 1.1) * 0.55);
  return c.lerp(new THREE.Color('#34100c'), clamp((-fleck - 0.35) * 1.5) * 0.6);
};

/* ---------- the embryo's place on a half (the left half's own coordinates) ---------- */
const ROOT: V[] = [[-0.3, 0.42, 0.13], [0.12, 0.55, 0.17], [0.58, 0.69, 0.17], [0.98, 0.72, 0.14], [1.3, 0.64, 0.1]];
interface Blade { from: V; to: V; wide: number; side: number }
const BLADES: Blade[] = [
  { from: [-0.34, 0.4, 0.15], to: [-1.3, -0.12, 0.13], wide: 0.34, side: 1 },
  { from: [-0.34, 0.42, 0.19], to: [-1.38, 0.44, 0.17], wide: 0.25, side: -1 },
];
/** The young plant as a few smooth strokes with a width at each end, for its shadow and the print it leaves. */
const STROKES: [V, V][] = [
  ...ROOT.slice(1).map((p, i): [V, V] => [[ROOT[i]![0], ROOT[i]![1], 0.15 - i * 0.025], [p[0], p[1], 0.125 - i * 0.025]]),
  ...BLADES.map((b): [V, V] => [[b.from[0], b.from[1], 0.12], [b.to[0] * 0.92, b.to[1] * 0.92, b.wide * 0.55]]),
];
/** 1 on the young plant's place, fading to 0 a little way off it. (Third numbers are widths.) */
const near = (x: number, y: number, spread: number) => STROKES.reduce((most, [[ax, ay, ar], [bx, by, br]]) => {
  const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
  const r = ar + (br - ar) * k;
  return Math.max(most, 1 - smooth(r * 0.4, r + spread, Math.hypot(x - ax - dx * k, y - ay - dy * k)));
}, 0);

/* ---------- one half of the split bean ---------- */
/** `mirror` is the half without the young plant: it keeps only the shallow print where the plant lay. */
function Half({ t, mirror }: T & { mirror: boolean }) {
  const shapes = useMemo(() => {
    const flip = mirror ? -1 : 1;
    const face = seam(living(sheet((u, v) => {
      const [x, y] = edge(u * Math.PI * 2), r = Math.sin((v * Math.PI) / 2), px = x * r, py = y * r;
      const swell = 0.13 * Math.max(0, 1 - r ** 2) ** 0.7;
      const hollow = (mirror ? 0.05 : 0.035) * near(px * flip, py, mirror ? 0.16 : 0.2);
      return v3(px, py, swell - hollow + 0.012);
    }, 160, 70), { amount: 0.008, scale: 4, grain: 13, shade: 0.12, seed: mirror ? 9 : 2 }, (p) => {
      const r = clamp(Math.hypot(p.x / LONG, p.y / ACROSS));
      const c = mix('#eadda6', '#dbc47c', smooth(0.45, 1.05, r) + noise(p.x * 2.2, p.y * 2.2, mirror ? 4 : 1) * 0.35);
      c.lerp(new THREE.Color('#f4edc8'), clamp(noise(p.x * 7, p.y * 7, 2) - 0.1) * 0.5);
      // Shade where the young plant rests, or in the print it left.
      c.lerp(new THREE.Color(mirror ? '#cfb46a' : '#a68a47'), near(p.x * flip, p.y, mirror ? 0.16 : 0.2) * (mirror ? 0.3 : 0.5));
      return c;
    }), 160, 70);
    const back = seam(living(dome(-1, 1.045, THICK), { amount: 0.014, scale: 2.6, grain: 8, shade: 0.2, seed: mirror ? 5 : 1 }, skin), 150, 44);
    // The cut edge of the skin round the pale face: dark outside, a pale lining next to the flesh.
    const lip = seam(living(sheet((u, v) => {
      const [x, y] = edge(u * Math.PI * 2), k = 0.985 + v * 0.064;
      return v3(x * k, y * k, 0.004 + Math.sin(v * Math.PI) * 0.05);
    }, 220, 8), { amount: 0.006, scale: 7, grain: 14, shade: 0.1 }, (p, _u, v) => mix('#d9b982', '#6e271a', smooth(0.18, 0.62, v) + noise(p.x * 9, p.y * 9, 1) * 0.12)), 220, 8);
    return { face, back, lip };
  }, [mirror]);
  return (
    <>
      <Flesh t={t} id="cotyledon" shape={shapes.face} look={LOOK.flesh} grain={0.55} repeat={[7, 5]} />
      <Flesh t={t} id="coat" shape={shapes.back} look={LOOK.coat} grain={0.25} />
      <Flesh t={t} id="coat" shape={shapes.lip} look={LOOK.coat} />
    </>
  );
}

/** A flap of the skin peeling away from the lower edge of a half. */
function Flap({ t }: T) {
  const shapes = useMemo(() => {
    const curl = (lift: number) => (u: number, v: number) => {
      // From the outline outwards and up, glossy side to the front, with a ragged free edge.
      const a = -2.5 + u * 1.2, [x, y] = edge(a);
      const reach = Math.sin(Math.PI * u) ** 0.5 * (0.85 + noise(u * 11, 2, 0) * 0.2);
      const s = v * reach * 1.25, out = 1.05 + Math.sin(s) * 0.29;
      return v3(x * out, y * out, -0.06 + (1 - Math.cos(s)) * 0.27 + lift);
    };
    return {
      // A pale torn edge shows the thickness of the skin.
      outer: living(sheet(curl(0.018), 90, 30), { amount: 0.012, scale: 5, grain: 9, shade: 0.2, seed: 3 }, (p, u, v) => skin(p, u, v).lerp(new THREE.Color('#dcb783'), smooth(0.86, 0.97, v))),
      inner: living(sheet(curl(0), 90, 30), { amount: 0.012, scale: 5, grain: 9, shade: 0.2, seed: 3 }, (p, _u, v) => mix('#cfa874', '#8d5236', 0.3 + noise(p.x * 5, p.y * 5, p.z * 5) * 0.5 + smooth(0.45, 1, v) * 0.55)),
    };
  }, []);
  return (
    <>
      <Flesh t={t} id="coat" shape={shapes.outer} look={LOOK.coat} grain={0.2} repeat={[6, 2]} />
      <Flesh t={t} id="coat" shape={shapes.inner} look={LOOK.lining} grain={0.3} repeat={[6, 2]} />
    </>
  );
}

/** A round, tapering body along a curve, with closed rounded ends. */
function taper(points: V[], radius: (s: number) => number, along = 90, round = 28) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => v3(...p)));
  const frames = curve.computeFrenetFrames(along, false);
  return sheet((u, v) => {
    const i = Math.round(v * along), a = u * Math.PI * 2, r = radius(v);
    return curve.getPointAt(v).addScaledVector(frames.normals[i]!, Math.cos(a) * r).addScaledVector(frames.binormals[i]!, Math.sin(a) * r);
  }, round, along);
}

/** A young leaf, folded along its midrib, with veins. `top` lifts a second face a little for thickness. */
function leaf({ from, to, wide, side }: Blade) {
  const a = v3(...from), b = v3(...to), length = b.clone().sub(a);
  const across = v3(-length.y, length.x, 0).normalize();
  return sheet((u, v) => {
    const k = u * 2 - 1;
    const half = wide * Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.035)) ** 0.75 * (1 - 0.35 * v ** 3);
    const p = a.clone().addScaledVector(length, v).addScaledVector(across, k * half + side * Math.sin(v * Math.PI) * 0.06);
    p.z += Math.sin(v * Math.PI) * 0.1 + k * k * 0.085 * Math.sin(v * Math.PI) - Math.exp(-k * k * 60) * 0.025;
    return p;
  }, 40, 50);
}
const veins: Paint = (p, u, v) => {
  const k = u * 2 - 1;
  const midrib = Math.exp(-k * k * 90);
  const branch = Math.max(0, Math.cos((v * 7 - Math.abs(k) * 2.4) * Math.PI * 2)) ** 14 * clamp(Math.abs(k) * 3);
  const c = mix('#e7dfa0', '#c3c865', smooth(0.05, 0.75, v) + noise(p.x * 6, p.y * 6, 3) * 0.2);
  return c.lerp(new THREE.Color('#f6f1c6'), Math.max(midrib, branch * 0.65));
};

function Embryo({ t }: T) {
  const shapes = useMemo(() => {
    const pale: Paint = (p) => mix('#f1e7bd', '#dfc785', smooth(0.85, 1.35, p.x) + noise(p.x * 5, p.y * 5, p.z * 5) * 0.22);
    const root = living(taper(ROOT, (s) => 0.165 * Math.min(1, Math.sqrt(s * 14 + 0.12)) * (1 - s ** 2.6 * 0.86) * Math.min(1, Math.sqrt((1 - s) * 18))), { amount: 0.008, scale: 8, grain: 18, shade: 0.12 }, pale);
    // The short joint that holds the young plant to this seed leaf.
    const joint = living(taper([[-0.28, 0.43, 0.11], [-0.24, 0.3, 0.08], [-0.2, 0.22, 0.03]], (s) => 0.1 * Math.sqrt(Math.max(0.02, 1 - s ** 2)), 30), { amount: 0.008, scale: 9, grain: 18 }, pale);
    const bud = living(taper([[-0.18, 0.43, 0.14], [-0.42, 0.4, 0.17], [-0.62, 0.37, 0.19]], (s) => 0.125 * Math.sqrt(Math.max(0.01, 1 - s ** 2)), 30), { amount: 0.008, scale: 9, grain: 18 }, pale);
    const blades = BLADES.map((b, i) => living(leaf(b), { amount: 0.007, scale: 9, grain: 20, shade: 0.1, seed: i }, veins));
    return { root, joint, bud, blades };
  }, []);
  return (
    <>
      <Flesh t={t} id="radicle" shape={shapes.root} look={LOOK.radicle} grain={0.12} repeat={[3, 8]} />
      <Flesh t={t} id="radicle" shape={shapes.joint} look={LOOK.radicle} />
      <Flesh t={t} id="plumule" shape={shapes.bud} look={LOOK.leaf} />
      {shapes.blades.map((g, i) => <Flesh key={i} t={t} id="plumule" shape={g} look={LOOK.leaf} grain={0.15} repeat={[2, 3]} />)}
    </>
  );
}

/* ---------- the whole seed ---------- */
function Whole({ t }: T) {
  const shapes = useMemo(() => {
    const sides = ([1, -1] as const).map((s) => seam(living(dome(s, 1, THICK * 0.95), { amount: 0.016, scale: 2.4, grain: 8, shade: 0.2, seed: s + 2 }, skin), 150, 44));
    // The scar lies flat on the skin along the hollow edge, where the two domes meet.
    const deep = THICK * 0.95;
    const scar = living(sheet((u, v) => {
      const swell = Math.sin(Math.PI * Math.min(0.985, 0.0075 + u * 0.985)) ** 0.5, k = v * 2 - 1;
      const z = k * 0.15 * swell;
      // How far out the dome's surface is at this height, lifted a little proud of it.
      const r = Math.max(0, 1 - (Math.abs(z) / deep) ** (1 / 0.55)) ** (1 / 2.3);
      const out = r + (0.012 + 0.03 * (1 - k * k) - 0.018 * Math.exp(-k * k * 40)) * swell + 0.006;
      const [x, y] = edge(Math.PI / 2 + 0.5 - u);
      return v3(x * r, y * out, z);
    }, 110, 30), { amount: 0.004, scale: 12, grain: 22, shade: 0.1 }, (p, _u, v) => {
      const k = v * 2 - 1;
      const c = mix('#eee3c6', '#c7ae80', 0.25 + noise(p.x * 14, p.y * 14, p.z * 14) * 0.5 + smooth(0.55, 1, Math.abs(k)) * 0.5);
      return c.lerp(new THREE.Color('#85613d'), Math.exp(-k * k * 70) * 0.85);
    });
    return { sides, scar };
  }, []);
  return (
    <group rotation={[0.82, -0.12, 0.06]}>
      {shapes.sides.map((g, i) => <Flesh key={i} t={t} id="coat" shape={g} look={LOOK.coat} grain={0.25} />)}
      <Flesh t={t} id="hilum" shape={shapes.scar} look={LOOK.scar} grain={0.3} repeat={[3, 10]} />
    </group>
  );
}

const ANCHORS: Record<'opened' | 'whole', Record<string, V>> = {
  opened: { coat: [2.36, -0.95, 0.3], cotyledon: [1.45, 0.35, 0.25], plumule: [-0.98, 1.2, 0.35], radicle: [-0.5, -1.08, 0.3] },
  whole: { coat: [0.7, -0.35, 0.75], hilum: [-0.12, 0.46, 0.82] },
};

export function Seed3D({ open, chosen, onChoose, radius }: { open: boolean; chosen: string | null; onChoose: (id: string | null) => void; radius: number }) {
  const view = open ? 'opened' : 'whole';
  return (
    <CodeStage key={view} studio parts={open ? OPENED : WHOLE} anchors={ANCHORS[view]} chosen={chosen} onChoose={onChoose}
      from={[0, -0.16, 1]} radius={radius} label={open ? 'A model of a bean seed split into two halves.' : 'A model of a whole bean seed.'}>
      {(t) => open ? (
        <group>
          <group position={[-1.22, 0, 0]} rotation={[0, 0.16, 0]}>
            <group rotation={[0, 0, -Math.PI / 2]}><Half t={t} mirror={false} /><Embryo t={t} /></group>
          </group>
          <group position={[1.22, 0, 0]} rotation={[0, -0.16, 0]}>
            <group rotation={[0, 0, Math.PI / 2]}><Half t={t} mirror /><Flap t={t} /></group>
          </group>
        </group>
      ) : <Whole t={t} />}
    </CodeStage>
  );
}
