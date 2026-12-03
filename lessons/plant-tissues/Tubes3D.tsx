/**
 * The cells of xylem and phloem standing side by side, each cut open down the front: a vessel with ring
 * and spiral bands, tracheids with pits, thick fibres, living parenchyma, and a sieve tube with its
 * companion cells.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic, sheet, tube } from '../../src/engine/three/organic';
import type { TissueLook } from '../../src/engine/three/tissue';
import { TUBE_PARTS, type TubeId } from './content';
import { Flesh, Many, v3, type V } from './flesh';

const LOOK = {
  vessel: { color: '#c46f4c', roughness: 0.42, clearcoat: 0.6, rim: 0.35, rimColor: '#ffc09a', mottle: 0.5, mottleTint: '#8a6048' },
  vesselIn: { color: '#e9b28e', roughness: 0.5, clearcoat: 0.5, rim: 0.15, mottle: 0.45 },
  band: { color: '#9e3f2a', roughness: 0.36, clearcoat: 0.7, rim: 0.3, rimColor: '#ff9a78' },
  tracheid: { color: '#cf8a55', roughness: 0.42, clearcoat: 0.6, rim: 0.35, rimColor: '#ffd0a0', mottle: 0.5 },
  tracheidIn: { color: '#efc39a', roughness: 0.5, clearcoat: 0.45, rim: 0.15 },
  pit: { color: '#8c4526', roughness: 0.45, clearcoat: 0.5 },
  fibre: { color: '#a8683a', roughness: 0.4, clearcoat: 0.6, rim: 0.35, rimColor: '#ffc890', mottle: 0.5 },
  fibreCut: { color: '#e2b67c', roughness: 0.55, clearcoat: 0.35 },
  living: { color: '#b9a65a', roughness: 0.45, clearcoat: 0.55, rim: 0.35, rimColor: '#fff0b0' },
  livingIn: { color: '#ded08f', roughness: 0.55, clearcoat: 0.4, mottle: 0.6, mottleTint: '#a89860' },
  nucleus: { color: '#7c4a96', roughness: 0.36, clearcoat: 0.65, rim: 0.35, rimColor: '#d0a4ff' },
  grain: { color: '#f3ecd0', roughness: 0.3, clearcoat: 0.8 },
  sieve: { color: '#5f9d86', roughness: 0.36, clearcoat: 0.7, rim: 0.4, rimColor: '#bcffe4', mottle: 0.35, mottleTint: '#5a7a60' },
  sieveIn: { color: '#b7dcc6', roughness: 0.45, clearcoat: 0.55, rim: 0.2 },
  plate: { color: '#dcead0', roughness: 0.38, clearcoat: 0.6, rim: 0.3 },
  strand: { color: '#e8d9a8', roughness: 0.4, clearcoat: 0.6, rim: 0.3 },
  companion: { color: '#6fa592', roughness: 0.4, clearcoat: 0.6, rim: 0.35, rimColor: '#c8ffe8' },
  dense: { color: '#c79fb4', roughness: 0.55, clearcoat: 0.4, mottle: 0.65, mottleTint: '#8f6a8a' },
  soft: { color: '#8cac6a', roughness: 0.45, clearcoat: 0.55, rim: 0.35, rimColor: '#e0ffb0' },
  softIn: { color: '#c3d69c', roughness: 0.55, clearcoat: 0.4, mottle: 0.6, mottleTint: '#8a9a60' },
} satisfies Record<string, TissueLook>;

/** A little more than the back half, so that each wall wraps round. */
const FROM = Math.PI * 0.93, TO = Math.PI * 2.07;
interface Shell { out: THREE.BufferGeometry[]; inside: THREE.BufferGeometry; rims: THREE.BufferGeometry[] }

/** A tube cut open down the front, from `y0` to `y1`; `radius` may change along it (0 to 1). */
function shell(y0: number, y1: number, radius: (v: number) => number, thick: number, seed = 0): Shell {
  const at = (a: number, v: number, r: number) => v3(Math.cos(a) * r, y0 + (y1 - y0) * v, Math.sin(a) * r);
  const inner = (v: number) => Math.max(0.004, radius(v) - thick);
  const rough = (g: THREE.BufferGeometry, k: number) => organic(g, { amount: 0.008, scale: 7, grain: 15, seed: seed + k });
  const out = [rough(sheet((u, v) => at(FROM + u * (TO - FROM), v, radius(v)), 36, 40), 0)];
  const inside = rough(sheet((u, v) => at(FROM + u * (TO - FROM), v, inner(v)), 36, 40), 1);
  const rims = [FROM, TO].map((a) => rough(sheet((u, v) => at(a, v, inner(v) + (radius(v) - inner(v)) * u), 3, 40), 2));
  for (const v of [0, 1]) rims.push(rough(sheet((u, w) => at(FROM + u * (TO - FROM), v, inner(v) + (radius(v) - inner(v)) * w), 36, 2), 3));
  return { out, inside, rims };
}
/** Half a round end wall closing a cell. */
const lid = (y: number, r: number) => organic(sheet((u, v) => { const a = FROM + u * (TO - FROM); return v3(Math.cos(a) * r * v, y, Math.sin(a) * r * v); }, 30, 6), { amount: 0.008, scale: 8, grain: 15 });
/** A band running round the inside of a cut tube, rising by `climb` from one side to the other. */
const arc = (y: number, r: number, climb: number, wide: number) => tube(Array.from({ length: 13 }, (_, i) => { const a = FROM + (i / 12) * (TO - FROM); return [Math.cos(a) * r, y + (i / 12) * climb, Math.sin(a) * r] as V; }), wide, false, 48);
const spindle = (r: number) => (v: number) => r * Math.max(0.03, 1 - Math.abs(2 * v - 1) ** 3.2) ** 0.7;

const ball = organic(new THREE.SphereGeometry(1, 20, 14), { amount: 0.08, scale: 2, grain: 5 });
const ring = new THREE.TorusGeometry(1, 0.36, 8, 16);

function Walls({ t, id, s, out, inside, cut = out }: { t: Tools; id: TubeId; s: Shell; out: TissueLook; inside: TissueLook; cut?: TissueLook }) {
  return (
    <>
      {s.out.map((g, i) => <Flesh key={`o${i}`} t={t} id={id} shape={g} look={out} />)}
      <Flesh t={t} id={id} shape={s.inside} look={inside} />
      {s.rims.map((g, i) => <Flesh key={`r${i}`} t={t} id={id} shape={g} look={cut} />)}
    </>
  );
}

function Vessel({ t, x }: { t: Tools; x: number }) {
  const made = useMemo(() => {
    const cells = [0, 1, 2, 3].map((k) => shell(-2.2 + k * 1.1, -1.13 + k * 1.1, (v) => 0.46 - 0.035 * (2 * v - 1) ** 6, 0.075, k * 5));
    const bands: THREE.BufferGeometry[] = [];
    for (let y = -2.05; y < -0.1; y += 0.21) bands.push(arc(y, 0.375, 0.13, 0.034));
    for (let y = 0.14; y < 2.1; y += 0.25) bands.push(arc(y, 0.375, 0.015, 0.038));
    return { cells, bands };
  }, []);
  return (
    <group position={[x, 0, 0]}>
      {made.cells.map((s, i) => <Walls key={i} t={t} id="vessel" s={s} out={LOOK.vessel} inside={LOOK.vesselIn} />)}
      {made.bands.map((g, i) => <Flesh key={i} t={t} id="vessel" shape={g} look={LOOK.band} />)}
    </group>
  );
}

function Tracheid({ t, x }: { t: Tools; x: number }) {
  const made = useMemo(() => {
    const cells = ([[-2.2, -0.45, 0.04], [-0.75, 1.05, -0.05], [0.75, 2.2, 0.04]] as const).map(([a, b, shift], k) => ({ s: shell(a, b, spindle(0.27), 0.055, k * 7), shift, a, b }));
    const pits = cells.map(({ a, b }) => Array.from({ length: 22 }, (_, i) => {
      const v = 0.14 + (Math.floor(i / 2) / 11) * 0.72, ang = Math.PI * (i % 2 ? 1.36 : 1.64), r = spindle(0.27)(v) - 0.058;
      const o = new THREE.Object3D(); o.lookAt(-Math.cos(ang), 0, -Math.sin(ang));
      return { at: [Math.cos(ang) * r, a + (b - a) * v, Math.sin(ang) * r] as V, size: 0.032, turn: o.rotation.clone() };
    }));
    return { cells, pits };
  }, []);
  return (
    <group position={[x, 0, 0]}>
      {made.cells.map((c, i) => (
        <group key={i} position={[c.shift, 0, i === 1 ? 0.04 : 0]}>
          <Walls t={t} id="tracheid" s={c.s} out={LOOK.tracheid} inside={LOOK.tracheidIn} />
          <Many t={t} id="tracheid" shape={ring} look={LOOK.pit} items={made.pits[i]!} />
        </group>
      ))}
    </group>
  );
}

function Fibres({ t, x }: { t: Tools; x: number }) {
  const cells = useMemo(() => ([[-2.2, -0.2, 0.05], [-0.65, 1.55, -0.06], [0.95, 2.2, 0.05]] as const).map(([a, b, shift], k) => ({ s: shell(a, b, spindle(0.2), 0.135, k * 3), shift })), []);
  return <group position={[x, 0, 0]}>{cells.map((c, i) => <group key={i} position={[c.shift, 0, i === 1 ? 0.05 : 0]}><Walls t={t} id="fibre" s={c.s} out={LOOK.fibre} inside={LOOK.fibre} cut={LOOK.fibreCut} /></group>)}</group>;
}

/** A column of short living cells, each with a nucleus and stored grains. */
function Living({ t, id, x, count, r, out, inside, grains, seed }: { t: Tools; id: TubeId; x: number; count: number; r: number; out: TissueLook; inside: TissueLook; grains: number; seed: number }) {
  const made = useMemo(() => {
    const d = dice(seed), tall = 4.4 / count;
    return Array.from({ length: count }, (_, k) => {
      const a = -2.2 + k * tall, b = a + tall - 0.035;
      return {
        s: shell(a, b, (v) => r * (1 - 0.13 * (2 * v - 1) ** 6), 0.045, k * 4 + seed),
        lids: [lid(a, r * 0.85), lid(b, r * 0.85)],
        nucleus: [(d() - 0.5) * r * 0.5, a + tall * (0.3 + d() * 0.4), -r * 0.5] as V,
        grains: Array.from({ length: grains }, () => ({ at: [(d() - 0.5) * r * 1.2, a + tall * (0.15 + d() * 0.7), -r * (0.5 + d() * 0.25)] as V, size: 0.022 + d() * 0.028 })),
      };
    });
  }, [count, r, grains, seed]);
  return (
    <group position={[x, 0, 0]}>
      {made.map((c, i) => (
        <group key={i}>
          <Walls t={t} id={id} s={c.s} out={out} inside={inside} />
          {c.lids.map((g, j) => <Flesh key={j} t={t} id={id} shape={g} look={out} />)}
          <Flesh t={t} id={id} shape={ball} look={LOOK.nucleus} position={c.nucleus} scale={[r * 0.4, r * 0.52, r * 0.3]} />
          <Many t={t} id={id} shape={ball} look={LOOK.grain} items={c.grains} />
        </group>
      ))}
    </group>
  );
}

/** A flat end wall pierced by holes. */
function sievePlate(r: number) {
  const shape = new THREE.Shape().absarc(0, 0, r, 0, Math.PI * 2, false);
  const hole = (x: number, y: number) => shape.holes.push(new THREE.Path().absarc(x, y, r * 0.12, 0, Math.PI * 2, true));
  hole(0, 0);
  for (const [n, q] of [[6, 0.34], [12, 0.7]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; hole(Math.cos(a) * r * q, Math.sin(a) * r * q); }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 24 }).rotateX(-Math.PI / 2);
}

function Sieve({ t, x }: { t: Tools; x: number }) {
  const made = useMemo(() => {
    const cells = [0, 1, 2].map((k) => shell(-2.2 + k * 1.467, -0.76 + k * 1.467, (v) => 0.39 + 0.025 * (2 * v - 1) ** 4, 0.05, k * 9));
    const strands = [-0.2, 0.05, 0.22].map((dx, i) => tube(Array.from({ length: 12 }, (_, k) => [dx + Math.sin(k * 1.7 + i) * 0.045, -2.15 + k * 0.39, -0.31 + Math.abs(dx) * 0.45] as V), 0.012, false, 90));
    return { cells, strands, plate: sievePlate(0.385) };
  }, []);
  return (
    <group position={[x, 0, 0]}>
      {made.cells.map((s, i) => <Walls key={i} t={t} id="sieve" s={s} out={LOOK.sieve} inside={LOOK.sieveIn} />)}
      {made.strands.map((g, i) => <Flesh key={i} t={t} id="sieve" shape={g} look={LOOK.strand} />)}
      {[-0.755, 0.712].map((y) => <Flesh key={y} t={t} id="sieve" shape={made.plate} look={LOOK.plate} position={[0, y, 0]} rotation={[0.16, 0, 0]} />)}
    </group>
  );
}

const X: Record<TubeId, number> = { vessel: -2.15, tracheid: -1.27, fibre: -0.66, xparen: -0.06, sieve: 0.98, companion: 1.66, pparen: 2.26 };
const ANCHORS: Record<TubeId, V> = {
  vessel: [X.vessel, 0.85, 0.1], tracheid: [X.tracheid, -0.2, 0.15], fibre: [X.fibre, 0.55, 0.2], xparen: [X.xparen, -0.95, 0.15],
  sieve: [X.sieve, 0.1, 0.1], companion: [X.companion, -1.0, 0.15], pparen: [X.pparen, 1.0, 0.15],
};

export function Tubes3D({ chosen, onChoose }: { chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio parts={TUBE_PARTS} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0.1, 0.2, 1]} radius={2.78}
      label="A model of xylem and phloem cells cut open: water tubes on the left, food tubes on the right.">
      {(t) => (
        <group>
          <Vessel t={t} x={X.vessel} />
          <Tracheid t={t} x={X.tracheid} />
          <Fibres t={t} x={X.fibre} />
          <Living t={t} id="xparen" x={X.xparen} count={6} r={0.28} out={LOOK.living} inside={LOOK.livingIn} grains={9} seed={21} />
          <Sieve t={t} x={X.sieve} />
          <Living t={t} id="companion" x={X.companion} count={3} r={0.21} out={LOOK.companion} inside={LOOK.dense} grains={0} seed={8} />
          <Living t={t} id="pparen" x={X.pparen} count={5} r={0.27} out={LOOK.soft} inside={LOOK.softIn} grains={6} seed={33} />
        </group>
      )}
    </CodeStage>
  );
}
