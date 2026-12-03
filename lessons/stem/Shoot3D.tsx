/**
 * A young shoot in a pot, built in code. Lit from one side it bends towards the lamp; the ink rings spread
 * further apart on the side that grows longer. A pot tipped on its side in the dark shows the shoot turning up.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic, sheet } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { bend, type Light } from './paths';
import { Beads, Blade, Flesh, Many, curve, leafShape, taper, v3, type V } from './parts3d';

const LOOK = {
  stem: { color: '#6f9c38', roughness: 0.48, clearcoat: 0.5, sheen: 0.5, sheenColor: '#d8f0a8', rim: 0.45, rimColor: '#dcf6a0', mottle: 0.5, mottleTint: '#7a8a48' },
  longer: { color: '#c8dc74', roughness: 0.42, clearcoat: 0.55, rim: 0.45, rimColor: '#fbffc0', mottle: 0.25 },
  tip: { color: '#b0d050', roughness: 0.42, clearcoat: 0.55, rim: 0.45, rimColor: '#f8ffc0' },
  ink: { color: '#1c140e', roughness: 0.5, clearcoat: 0.3, rim: 0 },
  clay: { color: '#9a5334', roughness: 0.92, clearcoat: 0, sheen: 0.2, sheenColor: '#ffc8a8', rim: 0.18, rimColor: '#ffb088', mottle: 0.6, mottleTint: '#9a7060' },
  soil: { color: '#46301f', roughness: 0.97, clearcoat: 0.02, sheen: 0.05, sheenColor: '#a88060', rim: 0.02, rimColor: '#a88060', mottle: 0.9, mottleTint: '#3c3028' },
} satisfies Record<string, TissueLook>;

const LENGTH = 2.7;
const R = (s: number) => 0.17 - 0.085 * s;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Where the shoot leaves the soil: an upright pot below the middle, a tipped pot to the left. */
const foot = (light: Light) => (light === 'tipped' ? v3(-1.05, -0.55, 0) : v3(0, -0.85, 0));
const heading = (a: number) => v3(Math.sin(a), Math.cos(a), 0);
/** To the right of a direction, in the picture. */
const right = (d: THREE.Vector3) => v3(d.y, -d.x, 0);

/** The middle line of the shoot, with the direction at any fraction `s` of the way along it. */
export function line(light: Light, time: number) {
  const b = bend(light, time), long = LENGTH * (1 + 0.08 * (time / 100));
  const angle = (s: number) => b.start + b.angle * smooth(Math.min(1, Math.max(0, (s - 0.12) / 0.76)));
  const points = [foot(light)];
  for (let i = 1; i <= 40; i++) points.push(points[i - 1]!.clone().addScaledVector(heading(angle((i - 0.5) / 40)), long / 40));
  return { path: curve(points), angle, longer: b.longer };
}
/** A place beside the shoot: `side` is -1 for its left, 1 for its right; `out` in radii from the middle. */
function beside(l: ReturnType<typeof line>, s: number, side: number, out = 1, z = 0) {
  return l.path.getPointAt(s).addScaledVector(right(heading(l.angle(s))), side * R(s) * out).add(v3(0, 0, z));
}
/** Which side of the shoot (-1 left, 1 right) is the shaded or lower one. */
const longSide = (light: Light) => (light === 'left' || light === 'tipped' ? 1 : -1);

function Pot({ t, light }: { t: Tools; light: Light }) {
  const made = useMemo(() => {
    const corners: [number, number][] = [[0.02, -1.16], [0.52, -1.16], [0.56, -1.1], [0.76, -0.18], [0.86, -0.17], [0.87, 0.04], [0.76, 0.05], [0.73, -0.06]];
    // Points close together along each side, so that the clay's mottling is even and not streaked.
    const profile: [number, number][] = [];
    corners.slice(1).forEach(([x, y], i) => {
      const [a, b] = corners[i]!, n = Math.max(2, Math.ceil(Math.hypot(x - a, y - b) * 40));
      for (let k = 0; k < n; k++) profile.push([a + ((x - a) * k) / n, b + ((y - b) * k) / n]);
    });
    profile.push(corners.at(-1)!);
    const wall = organic(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 110), { amount: 0.012, scale: 11, grain: 22, shade: 0.4 });
    const soil = organic(sheet((u, v) => { const a = u * Math.PI * 2; return v3(Math.cos(a) * 0.75 * v, -0.02 + 0.07 * (1 - v * v), Math.sin(a) * 0.75 * v); }, 60, 18), { amount: 0.045, scale: 8, grain: 16, shade: 0.7 });
    const d = dice(19);
    const crumbs = Array.from({ length: 150 }, () => { const a = d() * Math.PI * 2, q = Math.sqrt(d()) * 0.7; return { at: [Math.cos(a) * q, 0.06 * (1 - (q / 0.75) ** 2), Math.sin(a) * q] as V, size: 0.015 + d() * d() * 0.04, turn: new THREE.Euler(d() * 3, d() * 3, d() * 3) }; });
    return { wall, soil, crumbs, crumb: organic(new THREE.IcosahedronGeometry(1, 1), { amount: 0.35, scale: 1.7 }) };
  }, []);
  const at = foot(light);
  return (
    <group position={[at.x, at.y, at.z]} rotation={[0, 0, light === 'tipped' ? -Math.PI / 2 : 0]}>
      <Flesh t={t} id="pot" shape={made.wall} look={LOOK.clay} />
      <Flesh t={t} id="pot" shape={made.soil} look={LOOK.soil} />
      <Many t={t} id="pot" shape={made.crumb} look={LOOK.soil} items={made.crumbs} />
    </group>
  );
}

const bead = new THREE.SphereGeometry(1, 12, 10);

function Shoot({ t, light, time }: { t: Tools; light: Light; time: number }) {
  const made = useMemo(() => {
    const l = line(light, time);
    const stem = taper(l.path, R, 90, 30, 0.004);
    const shade = longSide(light);
    // A paler strip along the side that grows longer.
    const strip = l.longer ? taper(curve(Array.from({ length: 20 }, (_, i) => beside(l, 0.18 + (0.7 * i) / 19, shade, 0.86, 0.02))), (u) => 0.012 + 0.028 * Math.sin(Math.PI * u), 60, 10, 0.001) : null;
    const rings = Array.from({ length: 8 }, (_, i) => {
      const s = 0.14 + i * 0.1, g = new THREE.TorusGeometry(R(s) * 1.06, 0.014, 8, 40);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), heading(l.angle(s))));
      const p = l.path.getPointAt(s);
      return g.translate(p.x, p.y, p.z);
    });
    // Leaves grow out in front and behind, so that both sides of the stem stay in view.
    const leaves = ([[0.42, 1.9, 0.75], [0.62, 4.4, 0.62], [0.96, 0.7, 0.46], [0.97, 2.8, 0.4], [0.98, 5.1, 0.36]] as const).map(([s, turn, size], i) =>
      leafShape({ from: l.path.getPointAt(s), turn, size, lift: i > 1 ? 1 : 0.5 }));
    const stalks = leaves.map((leaf) => taper(leaf.stalk, (u) => 0.045 - 0.022 * u, 20, 10));
    const end = l.path.getPointAt(1), way = heading(l.angle(1));
    const tip = taper(curve([end.clone().addScaledVector(way, -0.03), end.clone().addScaledVector(way, 0.12), end.clone().addScaledVector(way, 0.24)]), (u) => 0.1 * (1 - u) ** 0.6 + 0.008, 20, 18);
    // Auxin: made at the tip, and gathering on the side that is going to grow longer.
    const share = light === 'tipped' ? 0 : l.longer ? Math.min(1, 0.5 + time / 90) : 0.5;
    const d = dice(5);
    const auxin = light === 'tipped' ? [] : Array.from({ length: 24 }, (_, i) => {
      const on = i < Math.round(24 * share) ? shade : -shade;
      const s = 0.97 - ((i * 7) % 24) * 0.016 - d() * 0.015, out = 0.2 + d() * 0.65;
      // In front of the stem's surface, scattered across that half of it.
      return beside(l, s, on, out, R(s) * Math.sqrt(1 - out * out) + 0.02);
    });
    return { stem, strip, rings, leaves, stalks, tip, auxin };
  }, [light, time]);
  useEffect(() => () => { [made.stem, made.strip, made.tip, ...made.rings, ...made.stalks, ...made.leaves.map((l) => l.blade)].forEach((g) => g?.dispose()); }, [made]);
  const shade = longSide(light) > 0 ? 'shade' : 'lit';
  return (
    <group>
      <Flesh t={t} id="stem" shape={made.stem} look={LOOK.stem} />
      {made.strip && <Flesh t={t} id="shade" shape={made.strip} look={LOOK.longer} glow={0.08} />}
      {made.rings.map((g, i) => <Flesh key={i} t={t} id={shade} shape={g} look={LOOK.ink} />)}
      {made.stalks.map((g, i) => <Flesh key={i} t={t} id="stem" shape={g} look={LOOK.stem} />)}
      {made.leaves.map((l, i) => <Blade key={i} t={t} id={i > 1 ? 'tip' : 'stem'} shape={l.blade} opacity={0.97} />)}
      <Flesh t={t} id="tip" shape={made.tip} look={LOOK.tip} glow={0.08} />
      <Beads at={made.auxin} colour="#ffc21f" size={0.027} shape={bead} />
    </group>
  );
}

const LAMPS: Partial<Record<Light, V>> = { left: [-2.05, 0.9, -0.2], right: [2.05, 0.9, -0.2], above: [0, 2.7, -0.4] };

/** A soft round glow, bright in the middle and fading to nothing. */
function glowPicture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const fade = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, colour] of [[0, 'rgba(255,253,235,1)'], [0.13, 'rgba(255,244,190,0.98)'], [0.2, 'rgba(255,220,110,0.5)'], [0.5, 'rgba(255,205,80,0.13)'], [1, 'rgba(255,195,60,0)']] as const) fade.addColorStop(at, colour);
  g.fillStyle = fade; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A lamp: a soft glow that also lights the side of the shoot facing it. */
function Lamp({ light }: { light: Light }) {
  const map = useMemo(glowPicture, []);
  useEffect(() => () => map.dispose(), [map]);
  const at = LAMPS[light];
  if (!at) return null;
  return (
    <group position={at}>
      <pointLight color="#ffe3a0" intensity={9} distance={7} position={[0, 0, 0.5]} />
      <sprite scale={[1.9, 1.9, 1]} raycast={() => null}>
        <spriteMaterial map={map} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

export function Shoot3D({ light, time, parts, chosen, onChoose }: { light: Light; time: number; parts: CodePart[]; chosen: string | null; onChoose: (id: string | null) => void }) {
  const anchors = useMemo((): Record<string, V> => {
    const l = line(light, time);
    const arr = (p: THREE.Vector3): V => [p.x, p.y, p.z];
    return {
      // Under a lamp overhead the number stands beside the tip, clear of the light.
      tip: arr(light === 'above' ? l.path.getPointAt(1).add(v3(0.75, 0.05, 0)) : l.path.getPointAt(1).addScaledVector(heading(l.angle(1)), 0.5)),
      lit: arr(beside(l, 0.52, -1, 3.2, 0.2)),
      shade: arr(beside(l, 0.52, 1, 3.2, 0.2)),
    };
  }, [light, time]);
  // With the light on the right, the shaded side is the left one.
  const placed = longSide(light) > 0 ? anchors : { tip: anchors.tip!, lit: anchors.shade!, shade: anchors.lit! };
  return (
    <CodeStage studio parts={parts} anchors={placed} chosen={chosen} onChoose={onChoose} from={[0.05, 0.1, 1]} radius={2.85}
      label="A model of a young shoot in a pot, with ink rings on its stem and a lamp showing where the light comes from.">
      {(t) => (
        <group>
          <Pot t={t} light={light} />
          <Shoot t={t} light={light} time={time} />
          <Lamp light={light} />
        </group>
      )}
    </CodeStage>
  );
}
