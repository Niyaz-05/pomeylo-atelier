/**
 * A young plant built in code as a see-through model: xylem and phloem run from the finest roots, up a
 * ring of bundles in the stem, into every leaf. On the Paths page beads travel along those same tubes.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic, sheet } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import type { Flow } from './paths';
import { Beads, Blade, Flesh, Many, curve, leafShape, taper, v3, type LeafPlace, type V } from './parts3d';

const LOOK = {
  skin: { color: '#8dbb55', roughness: 0.42, clearcoat: 0.6, sheen: 0.5, rim: 0.5, rimColor: '#e4ffb4', mottle: 0.4, mottleTint: '#8a9a58' },
  knot: { color: '#74a23e', roughness: 0.5, clearcoat: 0.45, rim: 0.4, rimColor: '#dcf6a8', mottle: 0.5 },
  young: { color: '#a6c650', roughness: 0.45, clearcoat: 0.5, rim: 0.45, rimColor: '#f4ffbc', mottle: 0.35 },
  scale: { color: '#a8844e', roughness: 0.55, clearcoat: 0.4, rim: 0.35, rimColor: '#ffe0a8', mottle: 0.5 },
  xylem: { color: '#cf6a44', roughness: 0.4, clearcoat: 0.6, rim: 0.3, rimColor: '#ffbb92', mottle: 0.35, mottleTint: '#9a6a50' },
  phloem: { color: '#b283cc', roughness: 0.42, clearcoat: 0.55, rim: 0.3, rimColor: '#ecd6ff', mottle: 0.3, mottleTint: '#8a70a0' },
  root: { color: '#d9c39b', roughness: 0.55, clearcoat: 0.4, rim: 0.45, rimColor: '#fff0d0', mottle: 0.5, mottleTint: '#a89070' },
  hair: { color: '#f2e6cc', roughness: 0.6, clearcoat: 0.2, rim: 0.4, rimColor: '#ffffff' },
  soil: { color: '#46301f', roughness: 0.97, clearcoat: 0.02, sheen: 0.05, rim: 0.02, mottle: 0.9, mottleTint: '#3c3028' },
  crumb: { color: '#5c3f2c', roughness: 0.92, clearcoat: 0.03, sheen: 0.05, rim: 0.04 },
} satisfies Record<string, TissueLook>;

/* ---------- where things are ---------- */
const TOP = 4.25;
const axis = (y: number) => v3(0.07 * Math.sin(y * 0.95), y, 0.04 * Math.sin(y * 1.7));
const LEAVES: LeafPlace[] = [
  { from: axis(1.15), turn: Math.PI + 0.12, size: 1.75 },
  { from: axis(2.25), turn: -0.12, size: 1.65 },
  { from: axis(3.2), turn: Math.PI - 0.3, size: 1.25 },
];
/** The leaf shown sending food away. */
export const SOURCE = 1;
const radius = (y: number) => {
  const knots = LEAVES.reduce((s, l) => s + 0.045 * Math.exp(-(((y - l.from.y) / 0.09) ** 2)), 0);
  return 0.285 - 0.15 * Math.max(0, Math.min(1, y / TOP)) + knots;
};
/** A place in the stem at height `y`, `r` of the way out towards the skin, at angle `a` round it. */
const inside = (y: number, a: number, r: number) => axis(y).add(v3(Math.cos(a) * radius(y) * r, 0, Math.sin(a) * radius(y) * r));
const rising = (a: number, r: number, from: number, to: number) => Array.from({ length: 12 }, (_, i) => inside(from + ((to - from) * i) / 11, a, r));
const BUNDLES = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 + 0.2);
const XY = 0.42, PH = 0.74;

const MAIN: V[] = [[0, 0.02, 0], [0.03, -0.5, 0.02], [-0.04, -1.05, 0], [0.02, -1.6, 0.02], [-0.02, -2.15, 0]];
const main = curve(MAIN.map((p) => v3(...p)));
const SIDE_ROOTS: V[][] = [
  [[0.02, -0.38, 0], [0.5, -0.55, 0.12], [1.0, -0.9, 0.08], [1.45, -1.35, 0.15]],
  [[-0.02, -0.62, 0], [-0.55, -0.8, 0.1], [-1.05, -1.1, 0.15], [-1.35, -1.65, 0.08]],
  [[-0.03, -1.05, 0], [0.35, -1.3, 0.2], [0.6, -1.75, 0.22], [0.9, -2.1, 0.2]],
  [[0.02, -1.35, 0], [-0.3, -1.6, -0.1], [-0.62, -2.0, 0], [-0.7, -2.3, 0.05]],
  [[0, -0.2, 0], [-0.4, -0.28, -0.2], [-0.95, -0.45, -0.15], [-1.6, -0.62, -0.1]],
  [[0, -0.8, 0], [0.4, -0.95, -0.2], [0.75, -1.15, -0.2], [1.2, -1.7, -0.15]],
];
const sides = SIDE_ROOTS.map((p) => curve(p.map((q) => v3(...q))));
/** Points from the tip of side root `k` back to where it leaves the main root, then up the main root. */
const upFromRoot = (k: number, off: THREE.Vector3) => {
  const side = sides[k]!, join = SIDE_ROOTS[k]![0]![1];
  const back = Array.from({ length: 9 }, (_, i) => side.getPointAt(1 - i / 8));
  const trunk = Array.from({ length: 5 }, (_, i) => v3(0, join + 0.14 + ((-0.02 - join - 0.14) * i) / 4, 0));
  return [...back, ...(join < -0.2 ? trunk : [])].map((p) => p.clone().add(off));
};

const made = (() => {
  let kept: ReturnType<typeof build> | null = null;
  return () => (kept ??= build());
})();

function build() {
  const leaves = LEAVES.map((l) => leafShape(l));
  const skin = taper(curve(Array.from({ length: 24 }, (_, i) => axis(-0.04 + ((TOP + 0.04) * i) / 23))), (u) => radius(-0.04 + (TOP + 0.04) * u), 150, 36, 0.006);
  const joins = LEAVES.map((l) => new THREE.TorusGeometry(radius(l.from.y) * 0.99, 0.016, 8, 40).rotateX(Math.PI / 2).translate(axis(l.from.y).x, l.from.y - 0.02, axis(l.from.y).z));
  const xylem: THREE.BufferGeometry[] = [], phloem: THREE.BufferGeometry[] = [];
  const thin = (line: THREE.CatmullRomCurve3, from: number, to: number, along = 60) => taper(line, (u) => from + (to - from) * u, along, 8, 0.002);
  for (const a of BUNDLES) {
    xylem.push(thin(curve(rising(a, XY, -0.05, TOP - 0.12)), 0.03, 0.013, 90));
    phloem.push(thin(curve(rising(a, PH, -0.05, TOP - 0.12)), 0.022, 0.01, 90));
  }
  // A branch of each kind leaves a bundle, climbs the leaf stalk and runs out along the veins.
  const trace = leaves.map((leaf, i) => {
    const l = LEAVES[i]!, y = l.from.y;
    const lift = v3(0, 0.02, 0), drop = v3(0, -0.022, 0);
    const x = [inside(y - 0.42, l.turn, XY), inside(y - 0.12, l.turn, 0.55), ...[0.18, 0.5, 0.8].map((u) => leaf.stalk.getPointAt(u).add(lift))];
    const p = [inside(y - 0.42, l.turn, PH), inside(y - 0.12, l.turn, 0.85), ...[0.18, 0.5, 0.8].map((u) => leaf.stalk.getPointAt(u).add(drop))];
    const rib = (offset: number, w: number) => [0, 0.2, 0.4, 0.6, 0.8, 0.93].map((u) => leaf.at(u, w * (1 - u), offset));
    const xl = [...x, ...rib(0.024, 0.035)], pl = [...p, ...rib(0.018, -0.045)];
    xylem.push(thin(curve(xl), 0.028, 0.007));
    phloem.push(thin(curve(pl), 0.02, 0.006));
    for (const vein of leaf.veins.slice(1)) xylem.push(thin(vein, 0.011, 0.003, 24));
    return { xylem: xl, phloem: pl };
  });
  const stalks = leaves.map((leaf) => taper(leaf.stalk, (u) => 0.095 - 0.045 * u, 30, 16));
  // Roots: a main root and its branches, each with xylem at the middle and phloem beside it.
  const roots = [taper(main, (u) => 0.285 * (1 - u) ** 0.75 + 0.022, 70, 24, 0.012), ...sides.map((s) => taper(s, (u) => 0.105 * (1 - u) ** 0.8 + 0.016, 50, 14, 0.008))];
  const shift = (line: THREE.CatmullRomCurve3, by: THREE.Vector3, to = 0.97) => curve(Array.from({ length: 14 }, (_, i) => line.getPointAt((to * i) / 13).add(by.clone().multiplyScalar(1 - (0.8 * i) / 13))));
  xylem.push(thin(shift(main, v3(0, 0, 0)), 0.05, 0.008));
  for (const x of [-0.14, 0.14]) phloem.push(thin(shift(main, v3(x, 0, 0.05), 0.9), 0.024, 0.006));
  sides.forEach((s) => { xylem.push(thin(shift(s, v3(0, 0.014, 0)), 0.022, 0.004, 40)); phloem.push(thin(shift(s, v3(0, -0.03, 0)), 0.013, 0.003, 40)); });
  // Root hairs near the ends of the side roots.
  const d = dice(7), o = new THREE.Object3D(), up = v3(0, 1, 0);
  const hairs: { at: V; size: number; turn: THREE.Euler }[] = [];
  sides.forEach((s) => {
    for (let i = 0; i < 80; i++) {
      const u = 0.5 + d() * 0.4, at = s.getPointAt(u), t = s.getTangentAt(u);
      const out = v3(d() - 0.5, d() - 0.5, d() - 0.5).cross(t).normalize();
      o.quaternion.setFromUnitVectors(up, out);
      at.addScaledVector(out, 0.1 * (1 - u) ** 0.8 + 0.012);
      hairs.push({ at: [at.x, at.y, at.z], size: 0.07 + d() * 0.09, turn: o.rotation.clone() });
    }
  });
  // Soil, cut away so that the roots stand in front of its face.
  const edge = (u: number, v: number) => 1 - 0.1 * Math.abs(2 * u - 1) ** 3 - 0.08 * v ** 4;
  const wall = organic(sheet((u, v) => v3((u - 0.5) * 4.1 * edge(u, v), -v * 2.65 * edge(u, v * 0.4) + 0.02, -0.5 - 0.12 * noise(u * 9, v * 7, 3)), 110, 80), { amount: 0.09, scale: 5, grain: 11, shade: 0.75 });
  const top = organic(sheet((u, v) => v3((u - 0.5) * 4.1 * edge(u, 0), 0.02 + 0.06 * Math.sin(Math.PI * v), -0.5 - v * 0.65), 90, 20), { amount: 0.06, scale: 6, grain: 12, shade: 0.7 });
  const crumbs = Array.from({ length: 420 }, (_, i) => {
    const u = d(), onTop = i < 170, v = d();
    const at: V = onTop ? [(u - 0.5) * 4.0 * edge(u, 0), 0.04 + 0.06 * Math.sin(Math.PI * v), -0.5 - v * 0.6] : [(u - 0.5) * 3.9 * edge(u, v), -v * 2.55 * edge(u, v * 0.4), -0.45];
    return { at, size: 0.018 + d() * d() * 0.06, turn: new THREE.Euler(d() * 3, d() * 3, d() * 3) };
  });
  // Buds: overlapping scales sitting in the angle above a leaf stalk.
  const buds = [{ y: LEAVES[0]!.from.y + 0.13, turn: 0.15 }, { y: LEAVES[1]!.from.y + 0.14, turn: Math.PI - 0.1 }].map(({ y, turn }) => {
    const out = v3(Math.cos(turn), 0.9, Math.sin(turn)).normalize();
    const start = inside(y, turn, 0.85);
    return Array.from({ length: 5 }, (_, i) => {
      const lean = out.clone().applyAxisAngle(up, (i - 2) * 0.25).add(v3(0, (i - 2) * 0.06, 0.05 * (i % 2))).normalize();
      const long = 0.36 - Math.abs(i - 2) * 0.06;
      return taper(curve([start.clone(), start.clone().addScaledVector(lean, long * 0.6), start.clone().addScaledVector(lean, long).add(v3(0, 0.04, 0))]), (u) => 0.07 * Math.sin(Math.PI * Math.min(0.96, u * 0.8 + 0.12)), 16, 10);
    });
  });
  // The shoot tip: very young leaves folded round the growing point.
  const crown = axis(TOP - 0.06);
  const young = Array.from({ length: 6 }, (_, i) => leafShape({ from: crown.clone().add(v3(0, -0.18 + i * 0.035, 0)), turn: i * 2.4 + 0.5, size: 0.62 - i * 0.075, lift: 0.75 + i * 0.16 }));
  const point = taper(curve([crown.clone().add(v3(0, -0.02, 0)), crown.clone().add(v3(0.01, 0.17, 0)), crown.clone().add(v3(0.02, 0.34, 0))]), (u) => 0.13 * (1 - u) ** 0.6 + 0.012, 20, 18);
  const nodes = LEAVES.map((l) => taper(curve([-0.09, 0, 0.09].map((dy) => axis(l.from.y + dy - 0.03))), (u) => radius(l.from.y + (u - 0.5) * 0.18) * (0.9 + 0.13 * Math.sin(Math.PI * u)), 14, 30));

  /* The roads the beads travel. Water: from a root tip to a leaf or the shoot tip. */
  const toTip = (a: number, r: number, from: number) => rising(a, r, from, TOP - 0.1);
  const water = [
    [1, 0], [0, 1], [2, 2], [5, 1], [4, 0],
  ].map(([root, leaf]) => {
    const l = LEAVES[leaf!]!;
    return curve([...upFromRoot(root!, v3(0, 0.014, 0.01)), ...rising(l.turn, XY, 0.12, l.from.y - 0.5), ...trace[leaf!]!.xylem]);
  });
  water.push(curve([...upFromRoot(3, v3(0, 0.014, 0.01)), ...toTip(BUNDLES[1]!, XY, 0.12)]));
  const source = LEAVES[SOURCE]!;
  const out = [...trace[SOURCE]!.phloem].reverse();
  const down = [0, 2, 3, 1].map((k) => curve([...out, ...rising(source.turn, PH, source.from.y - 0.6, 0.12), ...upFromRoot(k, v3(0, -0.03, 0.01)).reverse()]));
  const upward = curve([...out, ...rising(source.turn, PH, source.from.y - 0.35, source.from.y + 0.1), ...rising(source.turn, PH, source.from.y + 0.4, TOP - 0.05), crown.clone().add(v3(0, 0.22, 0.03))]);

  return { leaves, skin, joins, xylem, phloem, stalks, roots, hairs, wall, top, crumbs, buds, young, point, nodes, water, down, upward };
}

const hair = new THREE.ConeGeometry(0.075, 1, 4, 1).translate(0, 0.5, 0);
const crumb = organic(new THREE.IcosahedronGeometry(1, 1), { amount: 0.35, scale: 1.7 });
const drop = new THREE.SphereGeometry(1, 12, 10);
const sugar = new THREE.OctahedronGeometry(1.25, 0);

/** Beads spread evenly along a road, `gap` apart, all having moved `gone` model units. */
function along(road: THREE.CatmullRomCurve3, gone: number, gap: number, start = 0) {
  const length = road.getLength(), count = Math.max(1, Math.floor(length / gap));
  return Array.from({ length: count }, (_, i) => road.getPointAt(((((gone + start + (i * length) / count) % length) + length) % length) / length));
}

export interface Moving { flow: Flow; time: number }

function Traffic({ flow, time }: Moving) {
  const m = made();
  // The distances already travelled are shared by all roads, so that beads never jump when a switch is changed.
  const water = flow.water.shown ? m.water.flatMap((road, i) => along(road, time * flow.water.speed, flow.water.gap, i * 0.17)) : [];
  const food = [
    ...(flow.food.down ? m.down.flatMap((road, i) => along(road, time * 0.45, 1.15, i * 0.29)) : []),
    ...(flow.food.up ? along(m.upward, time * 0.45, 0.42) : []),
  ];
  // Water leaving the leaves as vapour in daytime.
  const vapour = flow.water.vapour ? m.leaves.flatMap((leaf, i) => Array.from({ length: 9 }, (_, k) => {
    const u = (time * 0.28 + k / 9 + i * 0.13) % 1;
    return leaf.at(0.25 + ((k * 0.27) % 0.65), ((k * 0.61) % 1.4) - 0.7, 0.07 + u * 0.55).add(v3(Math.sin(u * 7 + k) * 0.06, u * 0.25, 0));
  })) : [];
  return (
    <>
      <Beads at={water} colour="#4fb4ff" size={0.062} shape={drop} />
      <Beads at={food} colour="#ffc21f" size={0.064} shape={sugar} />
      <Beads at={vapour} colour="#bfe6ff" size={0.034} shape={drop} glow={0.4} opacity={0.6} />
    </>
  );
}

function Plant({ t, moving }: { t: Tools; moving?: Moving }) {
  const m = made();
  // The leaf sending food away is tinted while food is shown.
  const sending = !!moving?.flow.food.shown;
  return (
    <group position={[0, -DOWN, 0]}>
      <Soil wall={m.wall} top={m.top} crumbs={m.crumbs} />
      {m.xylem.map((g, i) => <Flesh key={`x${i}`} t={t} id="xylem" shape={g} look={LOOK.xylem} />)}
      {m.phloem.map((g, i) => <Flesh key={`p${i}`} t={t} id="phloem" shape={g} look={LOOK.phloem} />)}
      {moving && <Traffic {...moving} />}
      <Flesh t={t} id="stem" shape={m.skin} look={LOOK.skin} clear={0.2} order={2} />
      {m.nodes.map((g, i) => <Flesh key={i} t={t} id="node" shape={g} look={LOOK.knot} clear={0.3} order={2} />)}
      {m.joins.map((g, i) => <Flesh key={i} t={t} id="node" shape={g} look={LOOK.knot} />)}
      {m.roots.map((g, i) => <Flesh key={i} t={t} id="root" shape={g} look={LOOK.root} clear={0.32} order={2} />)}
      <Many t={t} id="root" shape={hair} look={LOOK.hair} items={m.hairs} />
      {m.stalks.map((g, i) => <Flesh key={i} t={t} id="leaf" shape={g} look={LOOK.skin} clear={0.3} order={2} />)}
      {m.leaves.map((l, i) => <Blade key={i} t={t} id="leaf" shape={l.blade} opacity={0.84} tint={sending && i === SOURCE ? '#e8f29a' : '#ffffff'} />)}
      {m.buds.flat().map((g, i) => <Flesh key={i} t={t} id="bud" shape={g} look={i % 5 === 2 ? LOOK.young : LOOK.scale} />)}
      <Flesh t={t} id="tip" shape={m.point} look={LOOK.young} glow={0.06} />
      {m.young.map((l, i) => <Blade key={i} t={t} id="tip" shape={l.blade} opacity={0.95} tint="#dcf0a0" />)}
    </group>
  );
}

/** The soil is only a backdrop: it is not a part to be tapped, so it never lights or fades. */
function Soil({ wall, top, crumbs }: { wall: THREE.BufferGeometry; top: THREE.BufferGeometry; crumbs: { at: V; size: number; turn: THREE.Euler }[] }) {
  const made = useMemo(() => {
    const face = makeTissueMaterial({ ao: 0.9, ...LOOK.soil }, true);
    const bits = makeTissueMaterial({ ao: 0, mottle: 0, ...LOOK.crumb }, true);
    const mesh = new THREE.InstancedMesh(crumb, bits, crumbs.length), o = new THREE.Object3D();
    crumbs.forEach((it, i) => { o.position.set(...it.at); o.scale.setScalar(it.size); o.rotation.copy(it.turn); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    return { face, bits, mesh };
  }, [crumbs]);
  useEffect(() => () => { made.face.dispose(); made.bits.dispose(); }, [made]);
  return <><mesh geometry={wall} material={made.face} /><mesh geometry={top} material={made.face} /><primitive object={made.mesh} /></>;
}

/** The plant sits this much lower than the figures it is built with, so that it is centred. */
const DOWN = 1.1;
/** Where each part's number floats: beside its part, far enough from the others to be tapped on a phone. */
function anchors(): Record<string, V> {
  const m = made();
  const low = (p: THREE.Vector3): V => [p.x, p.y - DOWN, p.z];
  const beside = (y: number, x: number) => low(axis(y).add(v3(x, 0, 0.25)));
  return {
    tip: beside(TOP + 0.28, 0.2),
    leaf: low(m.leaves[0]!.at(0.62, 0.45, 0.06)),
    node: beside(LEAVES[2]!.from.y - 0.04, 0.42),
    bud: beside(1.5, 0.66),
    stem: beside(0.5, 0.28),
    // On the tubes themselves, so that the close-up ring sits on the stem.
    xylem: beside(1.8, -0.22),
    phloem: beside(2.76, -0.22),
    root: low(sides[0]!.getPointAt(0.62).add(v3(0, 0.1, 0.1))),
  };
}

export function Plant3D({ parts, chosen, onChoose, moving, label }: { parts: CodePart[]; chosen: string | null; onChoose: (id: string | null) => void; moving?: Moving; label: string }) {
  const places = useMemo(anchors, []);
  return (
    <CodeStage studio parts={parts} anchors={places} chosen={chosen} onChoose={onChoose} from={[0.06, 0.08, 1]} radius={3.85} label={label}>
      {(t) => <Plant t={t} moving={moving} />}
    </CodeStage>
  );
}
