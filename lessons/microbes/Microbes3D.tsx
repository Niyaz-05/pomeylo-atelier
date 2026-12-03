/**
 * Six microbes modelled in code, to look like medical renders: see-through living walls with the
 * insides showing, wet surfaces and uneven shapes. They are not to scale (the screen says so);
 * choosing one shows a real photograph of it in a circle.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic, sheet, tube } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { MICROBES } from './content';

type V = [number, number, number];
type T = { t: Tools };
interface Item { at: V; size: V | number; turn?: THREE.Euler }

/** One mesh of living material belonging to a microbe: lit when chosen, faded when another is. */
function Flesh({ t, id, shape, look, opacity = 1, order = 0, ...place }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; opacity?: number; order?: number; position?: V; rotation?: V; scale?: V | number }) {
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a8a80', ...look }, !!shape.getAttribute('_tissue'));
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    // A see-through wall drawn on one side only, so that its far side does not cloud the inside.
    if (opacity < 0.6) m.side = THREE.FrontSide;
    return m;
  }, [look, shape, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
  return <mesh geometry={shape} material={material} renderOrder={order} {...place} {...t.pick(id)} />;
}

/** Many small copies of one shape (grains, spores, hairs, protein units). */
function Many({ t, id, shape, look, items, opacity = 1 }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; items: Item[]; opacity?: number }) {
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0, mottle: 0, ...look }, false);
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    return m;
  }, [look, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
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

const ball = new THREE.SphereGeometry(1, 14, 10);
const hair = new THREE.CylinderGeometry(0.25, 1, 1, 5).translate(0, 0.5, 0);

const LOOK = {
  rodWall: { color: '#a98ad6', roughness: 0.28, clearcoat: 0.8, rim: 0.9, rimColor: '#e5d2ff', mottle: 0.4 },
  rodInside: { color: '#8a55b8', roughness: 0.5, clearcoat: 0.4, rim: 0.3, rimColor: '#e0b8ff' },
  dna: { color: '#4b2478', roughness: 0.45, clearcoat: 0.4 },
  yeastWall: { color: '#e6c993', roughness: 0.25, clearcoat: 0.85, rim: 0.9, rimColor: '#fff0c8', mottle: 0.3 },
  yeastInside: { color: '#d0a468', roughness: 0.55, clearcoat: 0.35, rim: 0.25, rimColor: '#ffe2ac', mottle: 0.6 },
  nucleus: { color: '#7d52a0', roughness: 0.4, clearcoat: 0.6, rim: 0.35, rimColor: '#d4a8ff' },
  vacuole: { color: '#a9d4e0', roughness: 0.1, clearcoat: 1, rim: 0.7, rimColor: '#e0fbff' },
  grain: { color: '#8f6336', roughness: 0.5, clearcoat: 0.3 },
  thread: { color: '#ded8bc', roughness: 0.45, clearcoat: 0.5, rim: 0.6, rimColor: '#fffbe0', mottle: 0.5, mottleTint: '#8f9070' },
  sporeCase: { color: '#4d5648', roughness: 0.55, clearcoat: 0.35, rim: 0.4, rimColor: '#b8c8a8', mottle: 0.7, mottleTint: '#40483c' },
  spore: { color: '#2f382f', roughness: 0.4, clearcoat: 0.55, rim: 0.3, rimColor: '#a0b498' },
  paraWall: { color: '#b9cbe4', roughness: 0.22, clearcoat: 0.85, rim: 1, rimColor: '#dcecff', mottle: 0.3 },
  paraInside: { color: '#b7a3b4', roughness: 0.55, clearcoat: 0.35, rim: 0.25, mottle: 0.65, mottleTint: '#8a7890' },
  cilia: { color: '#a9bbdc', roughness: 0.5, clearcoat: 0.3, rim: 0.3, rimColor: '#dfe9ff' },
  food: { color: '#c58c3e', roughness: 0.35, clearcoat: 0.7, rim: 0.4, rimColor: '#ffd890' },
  algaWall: { color: '#b4d97e', roughness: 0.18, clearcoat: 0.95, rim: 1, rimColor: '#ecffbc', mottle: 0.2 },
  cross: { color: '#9cbc62', roughness: 0.35, clearcoat: 0.6, rim: 0.3 },
  ribbon: { color: '#2f8a22', roughness: 0.38, clearcoat: 0.65, rim: 0.4, rimColor: '#b4ff8a', mottle: 0.5, mottleTint: '#5a8030' },
  pyrenoid: { color: '#12520f', roughness: 0.4, clearcoat: 0.6 },
  coat: { color: '#cf7e62', roughness: 0.34, clearcoat: 0.7, rim: 0.35, rimColor: '#ffc0a0' },
  core: { color: '#6a342a', roughness: 0.6, clearcoat: 0.2 },
} satisfies Record<string, TissueLook>;

/** Grains scattered inside an egg shape. */
function inside(seed: number, count: number, r: V, small: number, large: number): Item[] {
  const d = dice(seed), out: Item[] = [];
  while (out.length < count) {
    const x = d() * 2 - 1, y = d() * 2 - 1, z = d() * 2 - 1;
    if (x * x + y * y + z * z > 1) continue;
    out.push({ at: [x * r[0], y * r[1], z * r[2]], size: small + d() * d() * (large - small) });
  }
  return out;
}

/* ---------- bacteria: rod-shaped cells ---------- */
function Rod({ t, at, turn, length, seed }: T & { at: V; turn: V; length: number; seed: number }) {
  const R = 0.17;
  const wall = useMemo(() => organic(new THREE.CapsuleGeometry(R, length, 16, 40, 40), { amount: 0.01, scale: 7, grain: 14, seed }), [length, seed]);
  const body = useMemo(() => organic(new THREE.CapsuleGeometry(R * 0.7, length * 0.96, 12, 28, 30), { amount: 0.025, scale: 9, grain: 12, seed: seed + 3 }), [length, seed]);
  const dna = useMemo(() => {
    const d = dice(seed + 11);
    return tube(Array.from({ length: 14 }, (_, i) => [(d() - 0.5) * R, (i / 13 - 0.5) * length * 0.75, R * 0.55 + (d() - 0.5) * 0.05] as V), 0.014, false, 90);
  }, [length, seed]);
  const grains = useMemo(() => inside(seed + 5, 60, [R * 0.75, length * 0.55, R * 0.75], 0.008, 0.022), [length, seed]);
  return (
    <group position={at} rotation={turn}>
      <Flesh t={t} id="bacteria" shape={body} look={LOOK.rodInside} />
      <Flesh t={t} id="bacteria" shape={dna} look={LOOK.dna} />
      <Many t={t} id="bacteria" shape={ball} look={LOOK.dna} items={grains} />
      <Flesh t={t} id="bacteria" shape={wall} look={LOOK.rodWall} opacity={0.45} order={3} />
    </group>
  );
}
function Bacteria({ t }: T) {
  return (
    <group>
      <Rod t={t} at={[-0.28, 0.36, 0]} turn={[0.15, 0, 1.15]} length={0.8} seed={1} />
      <Rod t={t} at={[0.34, -0.1, 0.15]} turn={[-0.1, 0, 0.72]} length={0.95} seed={2} />
      <Rod t={t} at={[-0.42, -0.42, -0.1]} turn={[0.1, 0, 1.75]} length={0.55} seed={3} />
      <Rod t={t} at={[0.6, 0.6, -0.35]} turn={[0.5, 0, -0.35]} length={0.45} seed={4} />
    </group>
  );
}

/* ---------- yeast: one cell, with a bud ---------- */
function YeastCell({ t, at, size, turn = 0, seed }: T & { at: V; size: V; turn?: number; seed: number }) {
  const egg = (k: number) => { const g = new THREE.SphereGeometry(1, 64, 48); g.scale(size[0] * k, size[1] * k, size[2] * k); return g; };
  const wall = useMemo(() => organic(egg(1), { amount: 0.012, scale: 4, grain: 10, seed }), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const body = useMemo(() => { const g = egg(0.82); g.scale(1, 1, 0.35); g.translate(0, 0, -size[2] * 0.4); return organic(g, { amount: 0.02, scale: 6, grain: 9, seed: seed + 2 }); }, [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const grains = useMemo(() => inside(seed + 7, 26, [size[0] * 0.65, size[1] * 0.65, size[2] * 0.4], 0.014, 0.045), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={at} rotation={[0, 0, turn]}>
      <Flesh t={t} id="yeast" shape={body} look={LOOK.yeastInside} />
      <Many t={t} id="yeast" shape={ball} look={LOOK.grain} items={grains} />
      <Flesh t={t} id="yeast" shape={ball} look={LOOK.nucleus} position={[size[0] * 0.25, -size[1] * 0.2, 0]} scale={size[0] * 0.28} />
      <Flesh t={t} id="yeast" shape={ball} look={LOOK.vacuole} position={[-size[0] * 0.18, size[1] * 0.25, 0.02]} scale={size[0] * 0.33} opacity={0.75} order={2} />
      <Flesh t={t} id="yeast" shape={wall} look={LOOK.yeastWall} opacity={0.4} order={3} />
    </group>
  );
}
function Yeast({ t }: T) {
  return (
    <group>
      <YeastCell t={t} at={[-0.15, -0.2, 0]} size={[0.52, 0.66, 0.52]} turn={-0.45} seed={3} />
      <YeastCell t={t} at={[0.33, 0.53, 0.02]} size={[0.27, 0.31, 0.27]} turn={-0.6} seed={8} />
      <YeastCell t={t} at={[0.7, -0.52, -0.2]} size={[0.28, 0.34, 0.28]} turn={0.7} seed={5} />
    </group>
  );
}

/* ---------- bread mould: threads, stalks and spore cases ---------- */
function Mould({ t }: T) {
  const { threads, heads, spores } = useMemo(() => {
    const d = dice(41), threads: THREE.BufferGeometry[] = [], spores: Item[] = [];
    const strand = (points: V[], radius: number) => threads.push(organic(tube(points, radius, false, 60), { amount: radius * 0.25, scale: 11, grain: 16, shade: 0.2 }));
    // The web of threads that lies in the food.
    for (let i = 0; i < 13; i++) {
      const x = -0.95 + d() * 0.5, y = -0.72 + (d() - 0.5) * 0.4, z = (d() - 0.5) * 0.7;
      strand([[x, y, z], [x + 0.45, y + (d() - 0.5) * 0.4, z + (d() - 0.5) * 0.3], [x + 0.95, y + (d() - 0.5) * 0.45, z + (d() - 0.5) * 0.3], [x + 1.4 + d() * 0.2, y + (d() - 0.6) * 0.5, z]], 0.018 + d() * 0.014);
    }
    const heads: { at: V; r: number }[] = [{ at: [-0.52, 0.55, 0.05], r: 0.24 }, { at: [0.13, 0.82, -0.15], r: 0.2 }, { at: [0.68, 0.36, 0.12], r: 0.22 }];
    heads.forEach(({ at, r }, i) => {
      const foot: V = [at[0] * 0.35, -0.68, 0];
      strand([foot, [(foot[0] + at[0]) / 2 + (i - 1) * 0.08, (foot[1] + at[1]) / 2, at[2] / 2], [at[0], at[1] - r * 0.7, at[2]]], 0.033);
      for (let k = 0; k < 150; k++) {
        const y = d() * 1.75 - 0.75, a = d() * Math.PI * 2, q = Math.sqrt(Math.max(0, 1 - y * y));
        spores.push({ at: [at[0] + Math.cos(a) * q * r, at[1] + y * r, at[2] + Math.sin(a) * q * r], size: r * (0.1 + d() * 0.07) });
      }
    });
    return { threads, heads, spores };
  }, []);
  const head = useMemo(() => organic(new THREE.SphereGeometry(1, 40, 30), { amount: 0.05, scale: 4, grain: 9, seed: 6 }), []);
  return (
    <group>
      {threads.map((g, i) => <Flesh key={i} t={t} id="mould" shape={g} look={LOOK.thread} />)}
      {heads.map((h) => <Flesh key={h.at[0]} t={t} id="mould" shape={head} look={LOOK.sporeCase} position={h.at} scale={h.r * 0.96} />)}
      <Many t={t} id="mould" shape={ball} look={LOOK.spore} items={spores} />
    </group>
  );
}

/* ---------- Paramecium: a slipper-shaped cell covered in fine hairs ---------- */
/** A point on the body; `u` runs from one end to the other, `v` round it. */
function slipper(u: number, v: number, k = 1) {
  const x = -Math.cos(u * Math.PI), a = v * Math.PI * 2;
  const r = 0.37 * Math.sqrt(Math.max(0, 1 - x * x)) ** 0.85 * (1 + 0.16 * x);
  // A shallow fold along one side (the mouth groove).
  const groove = 1 - 0.28 * Math.exp(-(((x - 0.1) / 0.35) ** 2)) * Math.max(0, Math.sin(a + 0.9)) ** 4;
  return new THREE.Vector3(x * 1.02 * k, Math.sin(a) * r * groove * k + 0.05 * x * x, Math.cos(a) * r * 0.82 * groove * k);
}
function Protozoan({ t }: T) {
  const wall = useMemo(() => organic(sheet((u, v) => slipper(u, v), 90, 60).rotateX(0), { amount: 0.008, scale: 6, grain: 13 }), []);
  const body = useMemo(() => {
    const g = sheet((u, v) => slipper(u, v, 0.86), 60, 40); g.scale(1, 1, 0.3); g.translate(0, 0, -0.14);
    return organic(g, { amount: 0.015, scale: 8, grain: 10, seed: 5 });
  }, []);
  const hairs = useMemo(() => {
    const d = dice(19), items: Item[] = [], up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion();
    for (let i = 1; i < 34; i++) for (let j = 0; j < 30; j++) {
      const u = i / 34, v = (j + (i % 2) * 0.5) / 30, p = slipper(u, v);
      const along = slipper(Math.min(1, u + 0.005), v).sub(slipper(u - 0.005, v)), round = slipper(u, v + 0.005).sub(slipper(u, v - 0.005));
      const n = round.cross(along).normalize();
      if (n.dot(new THREE.Vector3(0, p.y - 0.05 * Math.cos(u * Math.PI) ** 2, p.z)) < 0) n.negate();
      // The hairs lean backwards, as they do while the animal-like cell swims.
      n.addScaledVector(along.normalize(), -0.35 - d() * 0.25).normalize();
      items.push({ at: [p.x, p.y, p.z], size: [0.0045, 0.06 + d() * 0.035, 0.0045], turn: new THREE.Euler().setFromQuaternion(turn.setFromUnitVectors(up, n)) });
    }
    return items;
  }, []);
  const grains = useMemo(() => inside(29, 90, [0.75, 0.2, 0.16], 0.01, 0.035), []);
  return (
    <group rotation={[0, 0, 0.42]}>
      <Flesh t={t} id="protozoa" shape={body} look={LOOK.paraInside} />
      <Many t={t} id="protozoa" shape={ball} look={LOOK.food} items={grains} />
      <Flesh t={t} id="protozoa" shape={ball} look={LOOK.nucleus} position={[0.02, -0.02, 0.02]} scale={[0.25, 0.15, 0.13]} />
      {([[-0.55, 0.02, 0.11], [0.45, 0.1, 0.1], [0.62, -0.08, 0.07]] as const).map(([x, y, r]) => (
        <Flesh key={x} t={t} id="protozoa" shape={ball} look={LOOK.vacuole} position={[x, y, 0.06]} scale={r} opacity={0.75} order={2} />
      ))}
      <Many t={t} id="protozoa" shape={hair} look={LOOK.cilia} items={hairs} />
      <Flesh t={t} id="protozoa" shape={wall} look={LOOK.paraWall} opacity={0.38} order={3} />
    </group>
  );
}

/* ---------- Spirogyra: cells end to end, each with a ribbon-shaped chloroplast ---------- */
function Alga({ t }: T) {
  const R = 0.31, L = 0.72, CELLS = [-1, 0, 1];
  const wall = useMemo(() => organic(sheet((u, v) => {
    const a = u * Math.PI * 2, r = R * (1 - 0.1 * Math.abs(v * 2 - 1) ** 8);
    return new THREE.Vector3((v - 0.5) * L, Math.sin(a) * r, Math.cos(a) * r);
  }, 60, 24), { amount: 0.007, scale: 5, grain: 12 }), []);
  const cross = useMemo(() => new THREE.TorusGeometry(R * 0.9, 0.016, 10, 48).rotateY(Math.PI / 2), []);
  const disc = useMemo(() => new THREE.CircleGeometry(R * 0.9, 40).rotateY(Math.PI / 2), []);
  const { ribbons, dots } = useMemo(() => {
    const ribbons = CELLS.map((c) => {
      const points: V[] = Array.from({ length: 41 }, (_, i) => { const u = i / 40, a = u * Math.PI * 4.4 + c * 2; return [(u - 0.5) * L * 0.88, Math.sin(a) * R * 0.73, Math.cos(a) * R * 0.73]; });
      return organic(tube(points, 0.048, false, 220), { amount: 0.018, scale: 22, grain: 26, seed: c + 3 });
    });
    const dots = CELLS.map((c) => Array.from({ length: 11 }, (_, i): Item => { const u = (i + 0.5) / 11, a = u * Math.PI * 4.4 + c * 2; return { at: [(u - 0.5) * L * 0.88, Math.sin(a) * R * 0.86, Math.cos(a) * R * 0.86], size: 0.026 }; }));
    return { ribbons, dots };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group rotation={[0.1, -0.12, 0.55]} scale={0.98}>
      {CELLS.map((c, i) => (
        <group key={c} position={[c * L, 0, 0]}>
          <Flesh t={t} id="algae" shape={ribbons[i]!} look={LOOK.ribbon} />
          <Many t={t} id="algae" shape={ball} look={LOOK.pyrenoid} items={dots[i]!} />
          <Flesh t={t} id="algae" shape={wall} look={LOOK.algaWall} opacity={0.3} order={3} />
        </group>
      ))}
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <group key={x} position={[x * L, 0, 0]}>
          <Flesh t={t} id="algae" shape={cross} look={LOOK.cross} />
          <Flesh t={t} id="algae" shape={disc} look={LOOK.cross} opacity={0.25} order={2} />
        </group>
      ))}
    </group>
  );
}

/* ---------- tobacco mosaic virus: a hollow rod of repeating protein units ---------- */
function Virus({ t }: T) {
  const R = 0.23, L = 1.9;
  const units = useMemo(() => {
    const items: Item[] = [], round = 15, turns = 24;
    for (let i = 0; i < round * turns; i++) {
      const a = (i / round) * Math.PI * 2, x = (i / (round * turns) - 0.5) * L;
      items.push({ at: [x, Math.sin(a) * R * 0.8, Math.cos(a) * R * 0.8], size: [0.048, 0.075, 0.05], turn: new THREE.Euler(Math.PI / 2 - a, 0, 0) });
    }
    return items;
  }, []);
  const core = useMemo(() => organic(new THREE.CylinderGeometry(R * 0.72, R * 0.72, L * 0.97, 30, 1, true).rotateZ(Math.PI / 2), { amount: 0.003, scale: 9, grain: 15 }), []);
  const hole = useMemo(() => new THREE.RingGeometry(R * 0.28, R * 0.75, 30).rotateY(Math.PI / 2), []);
  return (
    <group rotation={[0.15, -0.42, 0.5]}>
      <Flesh t={t} id="virus" shape={core} look={LOOK.core} />
      {[-1, 1].map((s) => <Flesh key={s} t={t} id="virus" shape={hole} look={LOOK.core} position={[(s * L * 0.97) / 2, 0, 0]} />)}
      <Many t={t} id="virus" shape={ball} look={LOOK.coat} items={units} />
    </group>
  );
}

/* ---------- all six ---------- */
const DX = 2.55, DY = 2.3;
/** Where each microbe stands: two rows of three, in the order of their numbers. */
const PLACE: V[] = MICROBES.map((_, i) => [((i % 3) - 1) * DX, i < 3 ? DY / 2 : -DY / 2, 0]);
const ANCHORS: Record<string, V> = Object.fromEntries(MICROBES.map((m, i) => [m.id, [PLACE[i]![0] - 0.88, PLACE[i]![1] + 0.78, 0.4] as V]));
const DRAW = [Bacteria, Yeast, Mould, Protozoan, Alga, Virus];
/** Half the width and half the height of the whole group, in model units. */
export const HALF = [DX * 1.5, DY] as const;

export function Microbes3D({ chosen, onChoose, radius }: { chosen: string | null; onChoose: (id: string | null) => void; radius: number }) {
  return (
    <CodeStage studio parts={MICROBES} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0, 0.06, 1]} radius={radius}
      label="Models of six microbes: bacteria, yeast, bread mould, a protozoan, an alga and a virus.">
      {(t) => <group>{DRAW.map((One, i) => <group key={MICROBES[i]!.id} position={PLACE[i]}><One t={t} /></group>)}</group>}
    </CodeStage>
  );
}
