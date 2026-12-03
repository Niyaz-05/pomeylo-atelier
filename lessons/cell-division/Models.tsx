/**
 * The four division models, built in code to look like medical renders: cut-open or see-through living
 * cells with wet tissue surfaces. Positions come from division.ts.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic, sheet, tube, type Rough } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { amoeba, chromatids, plasmodium, ramp, type Chromatid, type V } from './division';

type T = { t: Tools };
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const LOOK = {
  wall: { color: '#9bb8a4', roughness: 0.6, clearcoat: 0.3, sheen: 0.3, sheenColor: '#e4fff0', rim: 0.25, rimColor: '#d8ffe8', mottle: 0.55, mottleTint: '#6f8f7c' },
  membrane: { color: '#c7a6c4', roughness: 0.4, clearcoat: 0.65, rim: 0.3, rimColor: '#ffe0f6', mottle: 0.3 },
  plasm: { color: '#cbb4cf', roughness: 0.6, clearcoat: 0.35, rim: 0.15, mottle: 0.6, mottleTint: '#8c7aa0' },
  grain: { color: '#9a7fa6', roughness: 0.5, clearcoat: 0.3, rim: 0.2 },
  lilyWall: { color: '#d8d2b4', roughness: 0.4, clearcoat: 0.7, rim: 0.35, rimColor: '#fff6cc', mottle: 0.3, mottleTint: '#a9a27e' },
  lilyPlasm: { color: '#9fc0c4', roughness: 0.6, clearcoat: 0.35, rim: 0.15, mottle: 0.6, mottleTint: '#688c96' },
  lilyGrain: { color: '#62868f', roughness: 0.5, clearcoat: 0.3, rim: 0.2 },
  envelope: { color: '#a982c8', roughness: 0.25, clearcoat: 0.9, rim: 0.7, rimColor: '#e8ccff', mottle: 0.2 },
  thread: { color: '#6b2f8e', roughness: 0.45, clearcoat: 0.4, rim: 0.3, rimColor: '#d39bff' },
  newThread: { color: '#a77fc4', roughness: 0.45, clearcoat: 0.4, rim: 0.3, rimColor: '#e8ccff' },
  nucleolus: { color: '#8d3f7d', roughness: 0.4, clearcoat: 0.6, rim: 0.3, rimColor: '#ffb0e0' },
  fibre: { color: '#f1f6ee', roughness: 0.4, clearcoat: 0.4, rim: 0.3, rimColor: '#ffffff' },
  newWall: { color: '#c3dca4', roughness: 0.5, clearcoat: 0.5, rim: 0.35, rimColor: '#efffd0', mottle: 0.4, mottleTint: '#86a06a' },
  zygote: { color: '#c9a9b8', roughness: 0.45, clearcoat: 0.6, rim: 0.35, rimColor: '#ffe0ee', mottle: 0.4 },
  amoebaSkin: { color: '#a9cdd0', roughness: 0.12, clearcoat: 1, rim: 0.9, rimColor: '#e2ffff', mottle: 0.15 },
  amoebaBack: { color: '#7fa6a6', roughness: 0.55, clearcoat: 0.4, rim: 0.25, rimColor: '#cff5f0', mottle: 0.7, mottleTint: '#56706e' },
  amoebaGrain: { color: '#c9b077', roughness: 0.45, clearcoat: 0.5, rim: 0.25 },
  red: { color: '#b5303c', roughness: 0.38, clearcoat: 0.65, rim: 0.4, rimColor: '#ff8e86', mottle: 0.3, mottleTint: '#8a3040' },
  redRim: { color: '#d2545c', roughness: 0.35, clearcoat: 0.7, rim: 0.4, rimColor: '#ffb0a4' },
  parasite: { color: '#a96fc0', roughness: 0.25, clearcoat: 0.85, rim: 0.55, rimColor: '#f0c8ff', mottle: 0.5, mottleTint: '#7a5a9a' },
  parasiteNucleus: { color: '#4b1560', roughness: 0.35, clearcoat: 0.7, rim: 0.35, rimColor: '#c890f0', mottle: 0.4 },
  pigment: { color: '#8a5a1e', roughness: 0.5, clearcoat: 0.4 },
} satisfies Record<string, TissueLook>;
/** The two chromosomes of each pair, and those of the other sex cell. */
const CHROMOSOME: TissueLook[] = [
  { color: '#b3175f', roughness: 0.36, clearcoat: 0.75, rim: 0.4, rimColor: '#ff8fc4', mottle: 0.5, mottleTint: '#7a4a7a' },
  { color: '#2f37b0', roughness: 0.36, clearcoat: 0.75, rim: 0.4, rimColor: '#97a4ff', mottle: 0.5, mottleTint: '#4a4a8a' },
  { color: '#137a5f', roughness: 0.36, clearcoat: 0.75, rim: 0.4, rimColor: '#8fffd8', mottle: 0.5, mottleTint: '#4a7a6a' },
];

/** Frees a geometry made while the model moves, when the next one replaces it. */
function useShape<G extends THREE.BufferGeometry>(make: () => G, deps: unknown[]): G {
  const shape = useMemo(make, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => shape.dispose(), [shape]);
  return shape;
}
const rough = (g: THREE.BufferGeometry, r: Rough) => organic(g, r);

/** One mesh of living material belonging to a part: lit when chosen, faded when another is. */
function Flesh({ t, id, shape, look, opacity = 1, order = 0, ...place }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; opacity?: number; order?: number; position?: V; rotation?: V; scale?: V | number }) {
  const baked = !!shape.getAttribute('_tissue');
  const material = useMemo(() => makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a7f88', ...look }, baked), [look, baked]);
  useEffect(() => () => material.dispose(), [material]);
  const clear = opacity < 0.995;
  if (material.transparent !== clear) { material.transparent = clear; material.needsUpdate = true; }
  material.opacity = opacity; material.depthWrite = opacity >= 0.6;
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
  if (opacity < 0.02) return null;
  return <mesh geometry={shape} material={material} renderOrder={order} {...place} {...t.pick(id)} />;
}

const ball = new THREE.SphereGeometry(1, 16, 12);
/** Many small grains. */
function Grains({ t, id, look, items }: T & { id: string; look: TissueLook; items: { at: V; size: number }[] }) {
  const material = useMemo(() => makeTissueMaterial({ ao: 0, mottle: 0, ...look }, false), [look]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(ball, material, items.length), o = new THREE.Object3D();
    items.forEach((it, i) => { o.position.set(...it.at); o.scale.setScalar(it.size); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    return m;
  }, [material, items]);
  return <primitive object={mesh} {...t.pick(id)} />;
}

/* ---------- chromosomes ---------- */
const tip = new THREE.SphereGeometry(1, 14, 10);
function Chromosome({ t, c }: T & { c: Chromatid }) {
  const length = c.long ? 0.98 : 0.62, grow = 0.45 + 0.55 * c.show;
  const open = Math.round(c.open * 40) / 40;
  const { shape, ends, radius } = useMemo(() => {
    const L = length, s = c.side;
    // Joined: one half of an X, touching its copy at the middle. Alone: a V with its point leading.
    const at = (x: number, joined: number, alone: number): V => [x * mix(0.5, 0.34, open) * L, mix(joined * s * L, -alone * s * L, open), 0];
    const points: V[] = [at(1, 0.27, 0.4), at(0.45, 0.12, 0.16), [0, mix(s * 0.05, 0, open), 0], at(-0.45, 0.12, 0.16), at(-1, 0.27, 0.4)];
    const radius = 0.082;
    return { shape: rough(tube(points, radius, false, 48), { amount: 0.014, scale: 14, grain: 22, shade: 0.45, seed: c.chromosome * 3 + s }), ends: [points[0]!, points[4]!], radius };
  }, [length, open, c.side, c.chromosome]);
  useEffect(() => () => shape.dispose(), [shape]);
  if (c.show < 0.03) return null;
  const look = CHROMOSOME[c.colour]!, opacity = Math.min(1, c.show * 1.5);
  return (
    <group position={c.pos} rotation={[0, c.yaw, c.roll, 'ZYX']}>
      <group scale={[1, 1, grow]}>
        <Flesh t={t} id="chromosomes" shape={shape} look={look} opacity={opacity} />
        {ends.map((p, i) => <Flesh key={i} t={t} id="chromosomes" shape={tip} look={look} opacity={opacity} position={p} scale={radius * 1.03} />)}
      </group>
    </group>
  );
}

/** Loose chromosome threads wound inside a nucleus of radius 1. */
function winding(seed: number, loops: number) {
  const d = dice(seed);
  return Array.from({ length: loops }, () => {
    let x = (d() - 0.5) * 1.1, y = (d() - 0.5) * 1.1, z = (d() - 0.5) * 1.1;
    const points: V[] = [];
    for (let i = 0; i < 9; i++) {
      points.push([x, y, z]);
      x += (d() - 0.5) * 0.75 - x * 0.22; y += (d() - 0.5) * 0.75 - y * 0.22; z += (d() - 0.5) * 0.75 - z * 0.22;
    }
    return tube(points, 0.034, false, 90);
  });
}

/** A see-through nucleus with, when asked, its loose threads (and their copies) inside. */
function Nucleus({ t, at, r, shown, threads = 0, copies = 0, seed = 1, bare = false }: T & { at: V; r: number; shown: number; threads?: number; copies?: number; seed?: number; /** No nucleolus, where chromosomes must be counted. */ bare?: boolean }) {
  const shell = useShape(() => rough(new THREE.SphereGeometry(1, 64, 48), { amount: 0.03, scale: 4, grain: 9, seed }), [seed]);
  const core = useShape(() => rough(new THREE.SphereGeometry(0.2, 28, 20), { amount: 0.03, scale: 9, grain: 14, seed }), [seed]);
  const first = useMemo(() => winding(seed + 11, 9), [seed]), second = useMemo(() => winding(seed + 57, 9), [seed]);
  if (shown < 0.02 && threads < 0.02) return null;
  return (
    <group position={at} scale={r}>
      {first.map((g, i) => <Flesh key={i} t={t} id="chromosomes" shape={g} look={LOOK.thread} opacity={threads} />)}
      {second.map((g, i) => <Flesh key={i} t={t} id="chromosomes" shape={g} look={LOOK.newThread} opacity={threads * copies} />)}
      {!bare && <Flesh t={t} id="nucleus" shape={core} look={LOOK.nucleolus} opacity={shown * 0.9} position={[0.3, 0.22, 0.45]} />}
      <Flesh t={t} id="nucleus" shape={shell} look={LOOK.envelope} opacity={shown * 0.34} order={4} />
    </group>
  );
}

/** A wall growing across a cell: from its middle outwards, from the floor of the cell to the cut face. */
function Septum({ t, id, grow, from, to, depth, upright = false, at = [0, 0, 0] }: T & { id: string; grow: number; from: number; to: number; depth: (along: number) => number; upright?: boolean; at?: V }) {
  const g = Math.round(grow * 40) / 40;
  const middle = (from + to) / 2, half = ((to - from) / 2) * Math.max(0.02, g);
  const face = useShape(() => rough(sheet((u, v) => {
    const along = middle + (u * 2 - 1) * half, z = mix(depth(along), 0.02, v);
    return upright ? v3(noise(along * 3, v * 3, 2) * 0.025, along, z) : v3(along, noise(along * 3, v * 3, 5) * 0.025, z);
  }, 60, 10), { amount: 0.012, scale: 7, grain: 13 }), [g, from, to, upright]);
  const edge = useShape(() => rough(tube(Array.from({ length: 9 }, (_, i): V => {
    const along = middle + (i / 4 - 1) * half, wave = noise(along * 3, 3, upright ? 2 : 5) * 0.025;
    return upright ? [wave, along, 0.03] : [along, wave, 0.03];
  }), 0.06, false, 60), { amount: 0.012, scale: 8, grain: 15 }), [g, from, to, upright]);
  if (g < 0.03) return null;
  return (
    <group position={at}>
      <Flesh t={t} id={id} shape={face} look={LOOK.newWall} />
      <Flesh t={t} id={id} shape={edge} look={LOOK.newWall} />
    </group>
  );
}

/** Redraws when the moment or the chosen part changes (the picture is drawn only on demand). */
function useRedraw(at: number, chosen: string | null) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [at, chosen, invalidate]);
}

/* ---------- mitosis: a plant cell ---------- */
const roundedRect = (u: number, w: number, h: number, power = 6) => {
  const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  const k = (Math.abs(c) ** power + Math.abs(s) ** power) ** (-1 / power);
  return [c * k * w, s * k * h] as const;
};
const sides = (w: number, h: number, depth: number) => sheet((u, v) => { const [x, y] = roundedRect(u, w, h); return v3(x, y, -v * depth); }, 200, 12);
const back = (w: number, h: number, z: number) => sheet((u, v) => { const [x, y] = roundedRect(u, w * v + 0.001, h * v + 0.001); return v3(x, y, z); }, 200, 24);
const lip = (w: number, h: number, wIn: number, hIn: number, z: number) => sheet((u, v) => {
  const [x, y] = roundedRect(u, w, h), [ix, iy] = roundedRect(u, wIn, hIn);
  return v3(x + (ix - x) * v, y + (iy - y) * v, z + Math.sin(v * Math.PI) * 0.07);
}, 220, 6);

function PlantCell({ t }: T) {
  const wallOut = useShape(() => rough(sides(2.0, 2.55, 1.2), { amount: 0.03, scale: 4, grain: 10 }), []);
  const wallBack = useShape(() => rough(back(2.0, 2.55, -1.2), { amount: 0.03, scale: 4, grain: 10 }), []);
  const wallLip = useShape(() => rough(lip(2.0, 2.55, 1.76, 2.31, 0), { amount: 0.018, scale: 9, grain: 16, seed: 3 }), []);
  const wallIn = useShape(() => rough(sides(1.76, 2.31, 1.02), { amount: 0.02, scale: 5, grain: 12, seed: 5 }), []);
  const memLip = useShape(() => rough(lip(1.77, 2.32, 1.69, 2.24, -0.03), { amount: 0.012, scale: 8, grain: 14 }), []);
  const memSide = useShape(() => rough(sides(1.69, 2.24, 0.94), { amount: 0.025, scale: 4, grain: 9, seed: 6 }), []);
  const plasm = useShape(() => rough(back(1.72, 2.27, -0.9), { amount: 0.07, scale: 3, grain: 5.5, shade: 0.5, seed: 11 }), []);
  const grains = useMemo(() => { const d = dice(13); return Array.from({ length: 420 }, () => ({ at: [(d() - 0.5) * 3.1, (d() - 0.5) * 4.1, -0.88 + d() * 0.14] as V, size: 0.012 + d() * d() * 0.05 })); }, []);
  return (
    <group>
      <Flesh t={t} id="wall" shape={wallOut} look={LOOK.wall} />
      <Flesh t={t} id="wall" shape={wallBack} look={LOOK.wall} />
      <Flesh t={t} id="wall" shape={wallLip} look={LOOK.wall} />
      <Flesh t={t} id="wall" shape={wallIn} look={LOOK.wall} />
      <Flesh t={t} id="cytoplasm" shape={memLip} look={LOOK.membrane} />
      <Flesh t={t} id="cytoplasm" shape={memSide} look={LOOK.membrane} />
      <Flesh t={t} id="cytoplasm" shape={plasm} look={LOOK.plasm} />
      <Grains t={t} id="cytoplasm" look={LOOK.grain} items={grains} />
    </group>
  );
}

/** Fine threads from the two ends of the cell to the chromosomes. */
function Spindle({ t, at, list }: T & { at: number; list: Chromatid[] }) {
  const strength = ramp(at, 2.4, 3) * (1 - ramp(at, 4.2, 4.8));
  const q = Math.round(at * 40) / 40;
  const fibres = useMemo(() => {
    const d = dice(41);
    return ([1, -1] as const).flatMap((side) => {
      const pole = (): V => [(d() - 0.5) * 0.2, side * 2.0, 0.1];
      const toChromosomes = list.filter((c) => c.side === side).flatMap((c) => [-0.07, 0.07].map((dx) => {
        const from = pole(), to: V = [c.pos[0] + dx, c.pos[1] + side * 0.06 * (1 - c.open), c.pos[2]];
        const mid: V = [(from[0] + to[0]) / 2 + to[0] * 0.14, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 + 0.05];
        return tube([from, mid, to], 0.009, false, 24);
      }));
      const long = [-1.35, -0.75, 0, 0.7, 1.4].map((x) => tube([pole(), [x * 0.75, side * 1.05, -0.2], [x, -side * 0.05, -0.3]], 0.006, false, 24));
      return [...toChromosomes, ...long];
    });
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => fibres.forEach((g) => g.dispose()), [fibres]);
  return <>{strength > 0.02 && fibres.map((g, i) => <Flesh key={i} t={t} id="spindle" shape={g} look={LOOK.fibre} opacity={strength * 0.75} />)}</>;
}

export function Mitosis({ t, at }: T & { at: number }) {
  useRedraw(at, t.chosen);
  const list = chromatids('mitosis', at);
  const old = 1 - ramp(at, 1.4, 2.4), young = ramp(at, 4.35, 5);
  return (
    <group>
      <PlantCell t={t} />
      <Nucleus t={t} at={[0, 0, -0.05]} r={1.05 + 0.08 * ramp(at, 0.2, 1)} shown={old} threads={1 - ramp(at, 1.15, 1.9)} copies={ramp(at, 0.15, 0.95)} />
      <Spindle t={t} at={at} list={list} />
      {list.map((c) => <Chromosome key={c.key} t={t} c={c} />)}
      {([1, -1] as const).map((side) => <Nucleus key={side} t={t} at={[0, side * 1.36, 0.1]} r={mix(0.6, 0.88, young)} shown={young} seed={side + 5} />)}
      <Septum t={t} id="newwall" grow={ramp(at, 4.3, 5)} from={-1.78} to={1.78} depth={() => -0.92} />
    </group>
  );
}

/* ---------- meiosis: a round cell of a lily ---------- */
const ROUND = 2.45;
const dome = (r: number, deep: number) => sheet((u, v) => {
  const a = u * Math.PI * 2, s = Math.sin((v * Math.PI) / 2), k = 1 + noise(Math.cos(a) * 1.6 + 2, Math.sin(a) * 1.6, 0.5) * 0.04;
  return v3(Math.cos(a) * s * r * k, Math.sin(a) * s * r * 1.04 * k, -Math.cos((v * Math.PI) / 2) * deep);
}, 160, 44);
const floorAt = (along: number) => -0.98 * Math.sqrt(Math.max(0.03, 1 - (along / 2.2) ** 2));
const hoop = (r: number, thick: number) => tube(Array.from({ length: 90 }, (_, i): V => {
  const a = (i / 90) * Math.PI * 2, k = 1 + noise(Math.cos(a) * 1.6 + 2, Math.sin(a) * 1.6, 0.5) * 0.04;
  return [Math.cos(a) * r * k, Math.sin(a) * r * 1.04 * k, 0];
}), thick, true, 300);

function RoundCell({ t, wall, plasm, wallId, plasmId, grain, size = 1 }: T & { wall: TissueLook; plasm: TissueLook; grain: TissueLook; wallId: string; plasmId: string; size?: number }) {
  const outer = useShape(() => rough(dome(ROUND, 1.4), { amount: 0.035, scale: 3.2, grain: 7 }), []);
  const rim = useShape(() => rough(hoop(2.34, 0.13), { amount: 0.018, scale: 7, grain: 14 }), []);
  const inner = useShape(() => rough(dome(2.24, 1.1), { amount: 0.06, scale: 3.4, grain: 5.5, shade: 0.5, seed: 8 }), []);
  const grains = useMemo(() => { const d = dice(29); return Array.from({ length: 420 }, () => { const a = d() * Math.PI * 2, q = Math.sqrt(d()) * 2.05, x = Math.cos(a) * q, y = Math.sin(a) * q; return { at: [x, y, floorAt(q) + 0.02 + d() * 0.14] as V, size: 0.012 + d() * d() * 0.05 }; }); }, []);
  return (
    <group scale={size}>
      <Flesh t={t} id={wallId} shape={outer} look={wall} />
      <Flesh t={t} id={wallId} shape={rim} look={wall} />
      <Flesh t={t} id={plasmId} shape={inner} look={plasm} />
      <Grains t={t} id={plasmId} look={grain} items={grains} />
    </group>
  );
}

export function Meiosis({ t, at }: T & { at: number }) {
  useRedraw(at, t.chosen);
  const joined = at > 6.45;
  const old = 1 - ramp(at, 1.3, 1.9);
  const two = ramp(at, 3.6, 4) * (1 - ramp(at, 4.6, 5)), four = ramp(at, 5.55, 6);
  return (
    <group>
      {joined
        ? <RoundCell t={t} wall={LOOK.zygote} plasm={LOOK.plasm} grain={LOOK.grain} wallId="zygote" plasmId="zygote" size={0.92} />
        : <RoundCell t={t} wall={LOOK.lilyWall} plasm={LOOK.lilyPlasm} grain={LOOK.lilyGrain} wallId="case" plasmId="cytoplasm" />}
      <Nucleus t={t} at={[0, 0, -0.05]} r={1.08 + 0.08 * ramp(at, 0.2, 1)} shown={old} threads={1 - ramp(at, 1.1, 1.85)} copies={ramp(at, 0.15, 0.95)} seed={3} />
      {([1, -1] as const).map((side) => <Nucleus key={side} t={t} at={[0, side * 1.18, 0.05]} r={0.85} shown={two * 0.85} seed={side + 8} />)}
      {([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([x, y]) => <Nucleus key={`${x}${y}`} t={t} at={[x * 1.05, y * 1.14, 0.15]} r={0.74} shown={joined ? 0 : four * 0.85} seed={x * 2 + y + 20} />)}
      <Nucleus t={t} at={[0, -0.05, 0.1]} r={1.35} shown={ramp(at, 6.7, 7) * 0.8} seed={31} bare />
      {chromatids('meiosis', at).map((c) => <Chromosome key={c.key} t={t} c={c} />)}
      {!joined && (
        <>
          <Septum t={t} id="newwall" grow={ramp(at, 3.4, 4)} from={-2.25} to={2.25} depth={floorAt} />
          <Septum t={t} id="newwall" grow={ramp(at, 5.4, 6)} from={0.02} to={2.34} depth={floorAt} upright />
          <Septum t={t} id="newwall" grow={ramp(at, 5.4, 6)} from={-2.34} to={-0.02} depth={floorAt} upright />
        </>
      )}
    </group>
  );
}

/* ---------- binary fission: an Amoeba ---------- */
/** The uneven, lobed outline of an Amoeba's body, upright, with an optional waist. `front` picks the half. */
function body(half: number, wide: number, waist: number, seed: number, front: boolean) {
  return sheet((u, v) => {
    const around = (front ? 0 : Math.PI) + u * Math.PI, y = -Math.cos(v * Math.PI);
    const squeeze = 1 - waist * Math.exp(-((y * half) ** 2) / 0.32);
    const base = Math.sqrt(Math.max(0, 1 - y * y)) * squeeze;
    const cx = Math.cos(around), sz = Math.sin(around);
    // Blunt false feet: slow bulges that grow out of the surface, none at the very ends or the waist.
    const lobe = 1 + (Math.max(0, noise(cx * 1.5 + seed, y * 2.6, sz * 1.5)) * 0.62 + noise(cx * 3 + seed, y * 4, sz * 3) * 0.12) * squeeze ** 2;
    return v3(cx * base * wide * lobe, y * half * (1 + noise(cx + seed, y * 2, sz) * 0.07 * (1 - y * y)), sz * base * wide * 0.62 * lobe);
  }, 80, 90);
}

function Blob({ t, half, wide, waist, seed, nuclei }: T & { half: number; wide: number; waist: number; seed: number; nuclei: V[] }) {
  const h = Math.round(half * 40) / 40, w = Math.round(waist * 40) / 40;
  const rear = useShape(() => rough(body(h, wide, w, seed, false), { amount: 0, grain: 5, seed }), [h, w, wide, seed]);
  const front = useShape(() => rough(body(h, wide, w, seed, true), { amount: 0, grain: 8, shade: 0.1, seed }), [h, w, wide, seed]);
  const grains = useMemo(() => {
    const d = dice(seed * 7 + 3), out: { at: V; size: number }[] = [];
    while (out.length < 230) {
      const y = d() * 1.8 - 0.9, a = d() * Math.PI * 2, q = Math.sqrt(d()) * 0.85;
      const r = Math.sqrt(1 - y * y) * (1 - w * Math.exp(-((y * h) ** 2) / 0.32)) * q * wide;
      const at: V = [Math.cos(a) * r, y * h, Math.sin(a) * r * 0.5 - 0.12];
      out.push({ at, size: 0.016 + d() * d() * 0.075 });
    }
    return out;
  }, [h, w, wide, seed]);
  const clear = grains.filter((g) => nuclei.every((n) => Math.hypot(g.at[0] - n[0], g.at[1] - n[1]) > 0.55));
  return (
    <group>
      <Flesh t={t} id="membrane" shape={rear} look={LOOK.amoebaBack} opacity={0.82} />
      <Grains t={t} id="cytoplasm" look={LOOK.amoebaGrain} items={clear} />
      <Flesh t={t} id="membrane" shape={front} look={LOOK.amoebaSkin} opacity={0.2} order={5} />
    </group>
  );
}

export function Binary({ t, at }: T & { at: number }) {
  useRedraw(at, t.chosen);
  const a = amoeba(at);
  const nuclei: V[] = a.nuclei < 0.03 ? [[0, 0, 0.1]] : [[0, a.nuclei, 0.1], [0, -a.nuclei, 0.1]];
  return (
    <group>
      {a.two
        ? ([1, -1] as const).map((side) => <group key={side} position={[0, side * a.gap, 0]}><Blob t={t} half={1.08} wide={1.45} waist={0} seed={side + 3} nuclei={[[0, 0, 0]]} /></group>)
        : <Blob t={t} half={a.half} wide={1.7} waist={a.waist} seed={1} nuclei={nuclei} />}
      {nuclei.map((p, i) => <Nucleus key={i} t={t} at={p} r={nuclei.length === 1 ? 0.62 : 0.47} shown={1} threads={0.85} seed={i + 40} />)}
      {nuclei.map((p, i) => <AmoebaCore key={i} t={t} at={p} r={nuclei.length === 1 ? 0.45 : 0.34} />)}
    </group>
  );
}
/** A solid heart to the Amoeba's nucleus, so that it reads clearly through the body. */
function AmoebaCore({ t, at, r }: T & { at: V; r: number }) {
  const shape = useShape(() => rough(new THREE.SphereGeometry(1, 40, 30), { amount: 0.06, scale: 3, grain: 7, seed: 14 }), []);
  return <Flesh t={t} id="nucleus" shape={shape} look={LOOK.envelope} opacity={0.72} position={at} scale={r} order={3} />;
}

/* ---------- multiple fission: Plasmodium in a red blood cell ---------- */
/** The back half of a red blood cell: a disc, thinner in its middle. */
const saucer = (r: number) => sheet((u, v) => {
  const a = u * Math.PI * 2, q = Math.sin((v * Math.PI) / 2);
  const thick = Math.sqrt(Math.max(0, 1 - q * q)) * (0.35 + 1.9 * q * q - 1.25 * q ** 4);
  return v3(Math.cos(a) * q * r, Math.sin(a) * q * r, -thick * 1.05 - 0.12);
}, 160, 48);

export function Multiple({ t, at }: T & { at: number }) {
  useRedraw(at, t.chosen);
  const p = plasmodium(at);
  const disc = useShape(() => rough(saucer(2.75), { amount: 0.025, scale: 3, grain: 8 }), []);
  const edge = useShape(() => rough(tube(Array.from({ length: 80 }, (_, i): V => { const a = (i / 80) * Math.PI * 2; return [Math.cos(a) * 2.74, Math.sin(a) * 2.74, -0.14]; }), 0.1, true, 260), { amount: 0.015, scale: 7, grain: 14 }), []);
  const parent = useShape(() => rough(new THREE.SphereGeometry(1, 72, 54), { amount: 0.13, scale: 2.1, grain: 5, seed: 6 }), []);
  const small = useShape(() => rough(new THREE.SphereGeometry(1, 40, 30), { amount: 0.07, scale: 2.5, grain: 6, seed: 12 }), []);
  const core = useShape(() => rough(new THREE.SphereGeometry(1, 32, 24), { amount: 0.09, scale: 3, grain: 8, seed: 21 }), []);
  const pigment = useMemo(() => { const d = dice(8); return Array.from({ length: 46 }, () => ({ at: [(d() - 0.5) * 0.4 - 0.4, (d() - 0.5) * 0.32 - 0.34, 0.35 + d() * 0.3] as V, size: 0.025 + d() * 0.045 })); }, []);
  return (
    <group>
      <Flesh t={t} id="host" shape={disc} look={LOOK.red} opacity={p.host} />
      <Flesh t={t} id="host" shape={edge} look={LOOK.redRim} opacity={p.host} />
      <Flesh t={t} id="parasite" shape={parent} look={LOOK.parasite} opacity={0.6 * p.parent} scale={[p.body * 1.08, p.body, p.body * 0.55]} order={4} />
      {p.at.slice(0, p.nuclei).map((place, i) => (
        <group key={i} position={place}>
          <Flesh t={t} id="nucleus" shape={core} look={LOOK.parasiteNucleus} scale={p.nuclei === 1 ? 0.36 : 0.24} />
          <Flesh t={t} id="small" shape={small} look={LOOK.parasite} opacity={0.58 * p.cut} scale={[0.46, 0.46, 0.38]} order={3} />
        </group>
      ))}
      <Grains t={t} id="parasite" look={LOOK.pigment} items={pigment} />
    </group>
  );
}
