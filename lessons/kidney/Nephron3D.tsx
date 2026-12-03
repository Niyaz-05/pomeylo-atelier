/**
 * One filter unit (nephron), built in code to look like living tissue: a bunch of capillaries in its cup,
 * the long tube, the blood vessel that runs beside it and the collecting tube. The walls are see-through,
 * and coloured dots take the ways set by nephron.ts. A teaching model: a real nephron is far more tangled.
 */
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { fate, filteredDots, KINDS, type Kind, type Setting, type Substance } from './nephron';

type V = [number, number, number];
const v = (p: V) => new THREE.Vector3(...p);
const curve = (points: V[]) => new THREE.CatmullRomCurve3(points.map(v), false, 'catmullrom', 0.5);

/** Half the width and height of the whole model. */
export const HALF: [number, number] = [3.45, 2.32];

const CUP = v([-1.95, 0.8, 0]);
const ENTRY: V = [-2.34, 1.34, 0];
const EXIT: V = [-1.86, 1.5, 0];
const IN: V[] = [[-3.4, 1.9, 0], [-2.95, 1.78, 0.05], [-2.58, 1.62, 0], ENTRY];
/** The blood vessel after the cup: it runs beside the tube, then leaves as a vein. */
const BESIDE: V[] = [EXIT, [-1.55, 1.98, 0], [-0.9, 1.5, -0.05], [-0.95, 0.55, -0.1], [-0.5, 0.16, -0.05], [0.0, 0.2, -0.1], [0.28, -0.55, -0.15], [0.42, -1.1, -0.2], [0.62, -0.45, -0.15], [0.85, 0.35, -0.1], [1.4, 0.34, -0.1], [1.8, 0.55, -0.2], [2.05, 1.25, -0.35], [2.75, 1.65, -0.35], [3.4, 1.85, -0.3]];
const TUBE: V[] = [[-1.72, 0.08, 0], [-1.55, -0.38, 0.05], [-1.15, -0.5, 0.25], [-0.92, -0.18, -0.05], [-1.0, -0.82, -0.2], [-0.55, -0.98, 0.1], [-0.35, -0.5, 0.28], [-0.1, -0.42, -0.05], [-0.1, -1.1, 0], [0.0, -1.78, 0], [0.32, -2.03, 0], [0.62, -1.8, 0], [0.66, -1.1, 0], [0.72, -0.5, 0], [0.98, -0.1, 0.22], [1.22, -0.55, -0.05], [1.5, -0.68, 0.2], [1.68, -0.2, 0], [2.0, -0.02, 0], [2.36, -0.22, 0]];
const DUCT: V[] = [[2.45, 0.95, 0], [2.42, 0.3, 0], [2.4, -0.25, 0], [2.46, -0.95, 0], [2.42, -1.6, 0], [2.5, -2.25, 0]];

const inflow = curve(IN), beside = curve(BESIDE), tubule = curve(TUBE), duct = curve(DUCT);
/** The capillaries of the bunch: each loops through the ball from the way in to the way out. */
const LOOPS = (() => {
  const d = dice(23);
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const turn = (i / 6) * Math.PI * 2;
    const mid = [0, 1, 2, 3].map((k): V => {
      const a = turn + k * 1.35, r = 0.2 + d() * 0.3;
      return [CUP.x + Math.cos(a) * r, CUP.y - 0.06 + Math.sin(a) * r, (d() - 0.5) * 0.7];
    });
    return curve([ENTRY, [CUP.x - 0.2, CUP.y + 0.32, 0], ...mid, [CUP.x + 0.08, CUP.y + 0.34, 0], EXIT]);
  });
})();

export const PARTS: CodePart[] = [
  { id: 'inflow', name: 'Blood coming in', text: 'A small artery brings blood that carries wastes.', real: { image: '/img/cast.webp', size: [1600, 1200], at: [620, 540], span: 1000, from: 'cast of kidney vessels' } },
  { id: 'bunch', name: 'Bunch of capillaries (glomerulus)', text: 'Blood is filtered here: water and small substances pass out. Blood cells are too big.', real: { image: '/img/filter-unit.webp', size: [958, 554], at: [700, 300], span: 440, from: 'slice of a pig’s kidney' } },
  { id: 'cup', name: 'Cup (Bowman’s capsule)', text: 'It holds the bunch of capillaries and collects the filtered liquid.', real: { image: '/img/filter-unit.webp', size: [958, 554], at: [760, 230], span: 440, from: 'slice of a pig’s kidney' } },
  { id: 'tube', name: 'Long tube (tubule)', text: 'As the liquid flows along, glucose, amino acids, salts and much water are taken back into the blood.', real: { image: '/img/tubules.webp', size: [1600, 902], at: [760, 440], span: 840, from: 'kidney tubes, ×400' } },
  { id: 'beside', name: 'Blood vessel beside the tube', text: 'It wraps round the tube and picks up everything that is taken back.' },
  { id: 'duct', name: 'Collecting tube', beyond: true, text: 'Many nephrons empty into it (collecting duct). It carries urine towards the ureter.' },
  { id: 'outflow', name: 'Blood going out', text: 'Cleaned blood leaves the kidney through a vein.' },
];
const ANCHORS: Record<string, V> = {
  inflow: [-3.0, 1.8, 0.2], bunch: [-2.05, 0.82, 0.5], cup: [-2.62, 0.3, 0.2], tube: [-0.75, -0.98, 0.3],
  beside: [0.0, 0.24, 0.1], duct: [2.45, -1.2, 0.3], outflow: [2.85, 1.7, -0.1],
};

const LOOK = {
  artery: { color: '#d0443a', roughness: 0.3, clearcoat: 0.8, rim: 0.6, rimColor: '#ff8a76', mottle: 0.2, mottleTint: '#8a2a26' },
  vein: { color: '#6a62b8', roughness: 0.32, clearcoat: 0.8, rim: 0.6, rimColor: '#b9b2ff', mottle: 0.2, mottleTint: '#3e3880' },
  cup: { color: '#e3b09a', roughness: 0.38, clearcoat: 0.7, sheen: 0.35, rim: 0.6, rimColor: '#ffd9c8', mottle: 0.35, mottleTint: '#b0786a' },
  tube: { color: '#e8b08e', roughness: 0.32, clearcoat: 0.8, rim: 0.85, rimColor: '#ffd6bc', mottle: 0.4, mottleTint: '#b07a70' },
  duct: { color: '#e6c690', roughness: 0.34, clearcoat: 0.8, rim: 0.8, rimColor: '#ffe8bc', mottle: 0.35, mottleTint: '#b89060' },
} satisfies Record<string, TissueLook>;

const tubeShape = (path: THREE.Curve<THREE.Vector3>, radius: number, seed: number, rough = 0.12) =>
  organic(new THREE.TubeGeometry(path, 220, radius, 20, false), { amount: radius * rough, scale: 6, grain: 14, shade: 0.4, seed });
/** The part of a curve between two fractions of its length. */
class Piece extends THREE.Curve<THREE.Vector3> {
  constructor(private whole: THREE.Curve<THREE.Vector3>, private from: number, private to: number) { super(); }
  getPoint(t: number, target = new THREE.Vector3()) { return this.whole.getPointAt(this.from + (this.to - this.from) * t, target); }
}

function Flesh({ t, id, shape, look, opacity, order = 1 }: { t: Tools; id: string; shape: THREE.BufferGeometry; look: TissueLook; opacity: number; order?: number }) {
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.8, ...look }, true);
    m.transparent = opacity < 1; m.depthWrite = opacity >= 0.9;
    return m;
  }, [look, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => shape.dispose(), [shape]);
  const lit = t.chosen === id;
  material.opacity = lit ? Math.min(1, opacity + 0.22) : t.chosen ? opacity * 0.65 : opacity;
  material.color.copy(t.tone(look.color, id));
  material.emissive.set(lit ? '#ffa412' : '#000000');
  material.emissiveIntensity = lit ? 0.3 : 0;
  return <mesh geometry={shape} material={material} renderOrder={order} {...t.pick(id)} />;
}

function Walls({ t }: { t: Tools }) {
  const shapes = useMemo(() => {
    // The cup: its far half, cut open towards the viewer, with a rim where it is cut, and a faint near half.
    const half = (r: number, front: boolean, seed: number) => {
      const g = new THREE.SphereGeometry(r, 72, 56, front ? 0 : Math.PI, Math.PI);
      g.scale(1, 1.04, 0.86).translate(CUP.x, CUP.y, 0);
      return organic(g, { amount: 0.018, scale: 4, grain: 12, seed });
    };
    const rim = (r: number, seed: number) => organic(new THREE.TorusGeometry(r, 0.035, 14, 120).scale(1, 1.04, 1).translate(CUP.x, CUP.y, 0), { amount: 0.008, scale: 8, seed });
    // Fine twigs of the blood vessel winding round the tube.
    const twigs = [[0.03, 0.4, 0], [0.5, 0.74, 2.2], [0.72, 0.97, 4.1]].map(([a, b, turn], i) => {
      const points: V[] = [];
      for (let k = 0; k <= 60; k++) {
        const u = a! + ((b! - a!) * k) / 60, p = tubule.getPointAt(u), along = tubule.getTangentAt(u);
        const one = new THREE.Vector3(0, 0, 1).cross(along).normalize(), two = along.clone().cross(one);
        const angle = turn! + k * 0.33;
        p.addScaledVector(one, Math.cos(angle) * 0.24).addScaledVector(two, Math.sin(angle) * 0.24);
        points.push([p.x, p.y, p.z]);
      }
      const near = (p: V) => {
        let best = 0, far = Infinity;
        for (let u = 0.1; u <= 0.85; u += 0.01) { const d = beside.getPointAt(u).distanceTo(v(p)); if (d < far) { far = d; best = u; } }
        const q = beside.getPointAt(best);
        return [q.x, q.y, q.z] as V;
      };
      return tubeShape(curve([near(points[0]!), ...points, near(points.at(-1)!)]), 0.025, i, 0.25);
    });
    return {
      back: half(0.94, false, 1), inner: half(0.85, false, 3), near: half(0.94, true, 2), rimOut: rim(0.94, 4), rimIn: rim(0.85, 5), twigs,
      loops: LOOPS.map((l, i) => tubeShape(l, 0.075, i * 3, 0.2)),
      inflow: tubeShape(inflow, 0.17, 7), red: tubeShape(new Piece(beside, 0, 0.45), 0.12, 8), mixed: tubeShape(new Piece(beside, 0.45, 0.8), 0.13, 9),
      out: tubeShape(new Piece(beside, 0.8, 1), 0.18, 10), tube: tubeShape(tubule, 0.17, 11), duct: tubeShape(duct, 0.24, 12),
    };
  }, []);
  return (
    <>
      <Flesh t={t} id="cup" shape={shapes.back} look={LOOK.cup} opacity={0.62} />
      <Flesh t={t} id="cup" shape={shapes.inner} look={LOOK.cup} opacity={0.3} />
      <Flesh t={t} id="cup" shape={shapes.near} look={LOOK.cup} opacity={0.07} order={5} />
      <Flesh t={t} id="cup" shape={shapes.rimOut} look={LOOK.cup} opacity={1} order={0} />
      <Flesh t={t} id="cup" shape={shapes.rimIn} look={LOOK.cup} opacity={0.85} />
      {shapes.loops.map((s, i) => <Flesh key={i} t={t} id="bunch" shape={s} look={LOOK.artery} opacity={0.5} order={3} />)}
      <Flesh t={t} id="inflow" shape={shapes.inflow} look={LOOK.artery} opacity={0.46} order={4} />
      <Flesh t={t} id="beside" shape={shapes.red} look={LOOK.artery} opacity={0.42} order={2} />
      <Flesh t={t} id="beside" shape={shapes.mixed} look={{ ...LOOK.vein, color: '#9a5790' }} opacity={0.42} order={2} />
      {shapes.twigs.map((s, i) => <Flesh key={i} t={t} id="beside" shape={s} look={i === 2 ? LOOK.vein : LOOK.artery} opacity={0.8} order={2} />)}
      <Flesh t={t} id="outflow" shape={shapes.out} look={LOOK.vein} opacity={0.5} order={2} />
      <Flesh t={t} id="tube" shape={shapes.tube} look={LOOK.tube} opacity={0.34} order={4} />
      <Flesh t={t} id="duct" shape={shapes.duct} look={LOOK.duct} opacity={0.36} order={4} />
    </>
  );
}

/* ---------- the moving dots ---------- */
export interface Track { kind: Substance; to: 'blood' | 'back' | 'urine'; points: THREE.Vector3[]; at: number[]; phase: number }

const sample = (path: THREE.Curve<THREE.Vector3>, from: number, to: number, spread: THREE.Vector3) => {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) * 60));
  return Array.from({ length: n + 1 }, (_, i) => path.getPointAt(from + ((to - from) * i) / n).add(spread));
};
/** Fraction of the collecting tube where the long tube joins it. */
const JOIN = 0.37;

/** The way every dot goes. The same dots start the same way whatever the setting; only their fates change. */
export function tracks(setting: Setting): Track[] {
  const out: Track[] = [];
  KINDS.forEach((kind, k) => {
    const d = dice(101 + k * 37), { back, filtered } = fate(kind, setting);
    for (let i = 0; i < kind.dots; i++) {
      const spread = (r: number) => new THREE.Vector3(d() - 0.5, d() - 0.5, d() - 0.5).multiplyScalar(r * 2);
      const loop = LOOPS[Math.floor(d() * LOOPS.length)]!, phase = (i + d() * 0.6) / kind.dots;
      const leaves = i < filteredDots(kind) && i < filtered;
      const thin = spread(0.035), wide = spread(0.09);
      let to: Track['to'] = 'blood', points: THREE.Vector3[];
      if (!leaves) {
        points = [...sample(inflow, 0, 1, wide), ...sample(loop, 0, 1, thin), ...sample(beside, 0, 1, thin)];
      } else {
        to = i < back ? 'back' : 'urine';
        const a = d() * Math.PI * 2, r = 0.64 + d() * 0.14;
        // In the cup the dot leaves a capillary, drifts through the gap and flows down to the tube.
        const gap = [new THREE.Vector3(CUP.x + Math.cos(a) * r, CUP.y + Math.sin(a) * r * 0.9, (d() - 0.5) * 0.3), new THREE.Vector3(CUP.x + 0.12 + (d() - 0.5) * 0.2, CUP.y - 0.7, 0)];
        points = [...sample(inflow, 0, 1, wide), ...sample(loop, 0, 0.25 + d() * 0.4, thin), ...gap];
        if (to === 'urine') points.push(...sample(tubule, 0, 1, wide), ...sample(duct, JOIN, 1, spread(0.13)));
        else {
          // Food goes back early; water and salts all the way along.
          const where = kind.id === 'food' ? 0.04 + d() * 0.3 : 0.08 + d() * 0.86;
          const here = tubule.getPointAt(where);
          let join = 0.1, near = Infinity;
          for (let u = 0.12; u <= 0.88; u += 0.01) { const gapTo = beside.getPointAt(u).distanceTo(here); if (gapTo < near) { near = gapTo; join = u; } }
          points.push(...sample(tubule, 0, where, wide), ...sample(beside, join, 1, thin));
        }
      }
      const at = [0];
      for (let j = 1; j < points.length; j++) at.push(at[j - 1]! + points[j]!.distanceTo(points[j - 1]!));
      out.push({ kind: kind.id, to, points, at, phase });
    }
  });
  return out;
}

/** The place a fraction of the way along a dot's track. */
export function place(track: Track, u: number, target = new THREE.Vector3()) {
  const length = track.at.at(-1)!, want = (((u % 1) + 1) % 1) * length;
  let lo = 0, hi = track.at.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (track.at[mid]! > want) hi = mid; else lo = mid; }
  const step = track.at[hi]! - track.at[lo]! || 1;
  return target.lerpVectors(track.points[lo]!, track.points[hi]!, (want - track.at[lo]!) / step);
}

const SHAPES: Record<Substance, () => THREE.BufferGeometry> = {
  water: () => new THREE.SphereGeometry(0.043, 12, 10),
  food: () => new THREE.OctahedronGeometry(0.072),
  salt: () => new THREE.BoxGeometry(0.074, 0.074, 0.074),
  urea: () => new THREE.TetrahedronGeometry(0.085),
  cell: () => new THREE.SphereGeometry(0.105, 18, 12).scale(1, 1, 0.45),
  protein: () => new THREE.DodecahedronGeometry(0.085),
};
/** Units of the model travelled each second. */
const SPEED = 0.55;

function Dots({ kind, all, clock, playing }: { kind: Kind; all: Track[]; clock: { current: number }; playing: boolean }) {
  const own = useMemo(() => all.filter((t) => t.kind === kind.id), [all, kind]);
  const shape = useMemo(SHAPES[kind.id], [kind]);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: kind.colour, emissive: kind.colour, emissiveIntensity: 0.4, roughness: 0.35, toneMapped: false }), [kind]);
  useEffect(() => () => { shape.dispose(); material.dispose(); }, [shape, material]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    const mesh = ref.current!;
    own.forEach((t, i) => {
      place(t, t.phase + (clock.current * SPEED) / t.at.at(-1)!, o.position);
      o.rotation.set(i + clock.current * 0.7, i * 2.1, 0);
      if (kind.id === 'cell') o.rotation.set(i, i * 2.1 + clock.current, 0);
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (playing) state.invalidate();
  });
  return <instancedMesh ref={ref} args={[shape, material, kind.dots]} frustumCulled={false} raycast={() => null} />;
}

function Flow({ setting, playing }: { setting: Setting; playing: boolean }) {
  const all = useMemo(() => tracks(setting), [setting]);
  const clock = useRef(7);
  useFrame((state, dt) => {
    if (playing) clock.current += Math.min(dt, 0.05);
    state.gl.domElement.dataset.time = clock.current.toFixed(2);
    state.gl.domElement.dataset.urine = String(all.filter((t) => t.to === 'urine').length);
  });
  // A change of setting or of play and pause draws a new frame.
  useFrame((state) => { if (playing) state.invalidate(); });
  return <>{KINDS.map((k) => <Dots key={k.id} kind={k} all={all} clock={clock} playing={playing} />)}</>;
}

export function Nephron3D({ setting, playing, chosen, onChoose, radius }: { setting: Setting; playing: boolean; chosen: string | null; onChoose: (id: string | null) => void; radius: number }) {
  return (
    <CodeStage studio parts={PARTS} anchors={ANCHORS} chosen={chosen} onChoose={onChoose} from={[0, 0, 1]} radius={radius}
      label="A model of one filter unit of a kidney, with coloured dots for the substances in blood and urine.">
      {(t) => <><Walls t={t} /><Flow setting={setting} playing={playing} /></>}
    </CodeStage>
  );
}
