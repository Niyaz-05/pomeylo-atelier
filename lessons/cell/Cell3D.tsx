/**
 * A cut-open animal cell and plant cell, built in code to look like medical renders: uneven living
 * shapes, wet tissue surfaces and fine inner structure. The front is cut away so the inside shows.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { dice, noise, organic, sheet, tube, type Rough } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { ANIMAL, PLANT } from './content';

type V = [number, number, number];
type T = { t: Tools };
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** One mesh of living material belonging to a part: lit when chosen, faded when another is. */
function Flesh({ t, id, shape, look, opacity = 1, order = 0, ...place }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; opacity?: number; order?: number; position?: V; rotation?: V; scale?: V | number }) {
  const material = useMemo(() => {
    const m = makeTissueMaterial({ ao: 0.9, mottle: 0.35, mottleTint: '#9a7f78', ...look }, !!shape.getAttribute('_tissue'));
    m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 0.6;
    return m;
  }, [look, shape, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  material.color.copy(t.tone(look.color, id));
  material.emissive.copy(t.tone(look.color, id));
  material.emissiveIntensity = t.glow(id);
  return <mesh geometry={shape} material={material} renderOrder={order} {...place} {...t.pick(id)} />;
}

/** Many small copies of one shape (grains, pores, small sacs). */
function Many({ t, id, shape, look, items, opacity = 1 }: T & { id: string; shape: THREE.BufferGeometry; look: TissueLook; items: { at: V; size: number; turn?: THREE.Euler }[]; opacity?: number }) {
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
    items.forEach((it, i) => { o.position.set(...it.at); o.scale.setScalar(it.size); o.rotation.copy(it.turn ?? new THREE.Euler()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    return m;
  }, [shape, material, items]);
  return <primitive object={mesh} {...t.pick(id)} />;
}

const ball = new THREE.SphereGeometry(1, 16, 12);
const pore = new THREE.TorusGeometry(1, 0.42, 8, 14);

/* ---------- looks ---------- */
const LOOK = {
  membrane: { color: '#d9858f', roughness: 0.34, clearcoat: 0.7, sheen: 0.4, sheenColor: '#ffd5d0', rim: 0.35, rimColor: '#ff9d9d', mottle: 0.25 },
  cytoplasm: { color: '#e9bfa9', roughness: 0.6, clearcoat: 0.35, rim: 0.15, mottle: 0.55, mottleTint: '#b98a86' },
  grain: { color: '#a8665c', roughness: 0.5, clearcoat: 0.3, rim: 0.2 },
  filament: { color: '#f4ddd0', roughness: 0.5, clearcoat: 0.2, rim: 0.2 },
  nucleus: { color: '#6f4aa6', roughness: 0.36, clearcoat: 0.65, rim: 0.35, rimColor: '#c9a4ff', mottle: 0.45, mottleTint: '#6a5a9a' },
  pore: { color: '#b79ae0', roughness: 0.35, clearcoat: 0.6, rim: 0.2 },
  chromatin: { color: '#40246e', roughness: 0.45, clearcoat: 0.4, rim: 0.2 },
  nucleolus: { color: '#c06aa8', roughness: 0.4, clearcoat: 0.6, rim: 0.3, rimColor: '#ffb0e0' },
  mito: { color: '#d9662f', roughness: 0.36, clearcoat: 0.7, rim: 0.35, rimColor: '#ffb070' },
  matrix: { color: '#f2ad78', roughness: 0.5, clearcoat: 0.4, rim: 0.15 },
  crista: { color: '#a8431c', roughness: 0.38, clearcoat: 0.6, rim: 0.2 },
  er: { color: '#3d9fb4', roughness: 0.34, clearcoat: 0.7, rim: 0.4, rimColor: '#a6f0ff' },
  ribosome: { color: '#1d4651', roughness: 0.5, clearcoat: 0.3 },
  golgi: { color: '#e0a93c', roughness: 0.34, clearcoat: 0.75, rim: 0.4, rimColor: '#ffe39a' },
  sac: { color: '#bfe0e8', roughness: 0.12, clearcoat: 0.9, rim: 0.6, rimColor: '#dffaff', mottle: 0.1 },
  wall: { color: '#6f9433', roughness: 0.65, clearcoat: 0.25, sheen: 0.3, sheenColor: '#d6efa0', rim: 0.2, rimColor: '#cde880', mottle: 0.6, mottleTint: '#5a6a30' },
  plantMembrane: { color: '#c9d58a', roughness: 0.4, clearcoat: 0.6, rim: 0.3, rimColor: '#f4ffc0' },
  plantPlasm: { color: '#a8bd62', roughness: 0.6, clearcoat: 0.3, mottle: 0.6, mottleTint: '#6f7f45' },
  vacuole: { color: '#7fbfe0', roughness: 0.08, clearcoat: 1, rim: 0.7, rimColor: '#d6f6ff', mottle: 0.15 },
  chloro: { color: '#2f7f2a', roughness: 0.38, clearcoat: 0.65, rim: 0.35, rimColor: '#a8f08a' },
  stroma: { color: '#6fb04a', roughness: 0.55, clearcoat: 0.4 },
  grana: { color: '#164a17', roughness: 0.4, clearcoat: 0.55, rim: 0.25, rimColor: '#7ad86a' },
} satisfies Record<string, TissueLook>;

const useShape = (make: () => THREE.BufferGeometry) => useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps
const rough = (g: THREE.BufferGeometry, r: Rough) => organic(g, r);

/* ---------- organelles ---------- */
function Nucleus({ t, at, r }: T & { at: V; r: number }) {
  const GAP = Math.PI * 0.55;
  const shell = useShape(() => rough(new THREE.SphereGeometry(r, 90, 64, Math.PI / 2 + GAP / 2, Math.PI * 2 - GAP), { amount: r * 0.035, scale: 4 / r, grain: 11 / r }));
  const inner = useShape(() => rough(new THREE.SphereGeometry(r * 0.9, 64, 48), { amount: r * 0.05, scale: 5 / r, grain: 8 / r, seed: 4 }));
  const clump = useShape(() => rough(new THREE.SphereGeometry(1, 28, 20), { amount: 0.28, scale: 2.4, grain: 5, seed: 9 }));
  const nucleolus = useShape(() => rough(new THREE.SphereGeometry(r * 0.3, 40, 30), { amount: r * 0.05, scale: 9 / r, grain: 14 / r, seed: 2 }));
  const { pores, clumps } = useMemo(() => {
    const d = dice(17), pores: { at: V; size: number; turn: THREE.Euler }[] = [], clumps: { at: V; size: number }[] = [];
    const look = new THREE.Object3D();
    while (pores.length < 110) {
      const y = d() * 2 - 1, a = d() * Math.PI * 2, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q;
      if (z > 0 && Math.abs(Math.atan2(x, z)) < GAP / 2 + 0.1) continue;
      look.position.set(0, 0, 0); look.lookAt(x, y, z);
      pores.push({ at: [x * r * 1.012, y * r * 1.012, z * r * 1.012], size: r * 0.028, turn: look.rotation.clone() });
    }
    while (clumps.length < 34) {
      const x = (d() - 0.5) * 1.5, y = (d() - 0.5) * 1.5, z = 0.55 + d() * 0.4;
      if (Math.hypot(x, y, z) > 1.05 || Math.hypot(x - 0.12, y - 0.05) < 0.3) continue;
      clumps.push({ at: [x * r * 0.62, y * r * 0.85, z * r * 0.82], size: r * (0.05 + d() * 0.09) });
    }
    return { pores, clumps };
  }, [r, GAP]);
  return (
    <group position={at}>
      <Flesh t={t} id="nucleus" shape={shell} look={LOOK.nucleus} />
      <Flesh t={t} id="nucleus" shape={inner} look={{ ...LOOK.nucleus, color: '#8e6cc4', roughness: 0.55 }} />
      <Many t={t} id="nucleus" shape={pore} look={LOOK.pore} items={pores} />
      <Many t={t} id="nucleus" shape={clump} look={LOOK.chromatin} items={clumps} />
      <Flesh t={t} id="nucleus" shape={nucleolus} look={LOOK.nucleolus} position={[r * 0.12, r * 0.05, r * 0.82]} />
    </group>
  );
}

/** A mitochondrion cut lengthwise: outer wall, paler inside, and the folded inner membrane. */
function Mitochondrion({ t, at, turn, size = 1, tilt = 0 }: T & { at: V; turn: number; size?: number; tilt?: number }) {
  const L = 0.5, R = 0.23;
  /** Half-width of the sausage shape along its length. */
  const half = (x: number) => { const e = Math.max(0, Math.abs(x) - L / 2) / R; return R * Math.sqrt(Math.max(0, 1 - e * e)) * (1 - 0.05 * Math.sin(x * 11)); };
  const span = L / 2 + R;
  const bowl = (grow: number) => sheet((u, v) => {
    const x = (u * 2 - 1) * span, a = Math.PI * (1 + v);
    return v3(x * grow, Math.cos(a) * half(x) * grow, Math.sin(a) * half(x) * grow * 0.8);
  }, 64, 28);
  const outer = useShape(() => rough(bowl(1), { amount: 0.008, scale: 9, grain: 22 }));
  const inside = useShape(() => rough(bowl(0.86), { amount: 0.006, scale: 12, grain: 26, seed: 3 }));
  const rim = useShape(() => {
    const edge = (side: number) => Array.from({ length: 33 }, (_, i) => { const x = -span + (i / 32) * 2 * span; return [x * side, side * half(x) * 0.97, 0] as V; });
    return rough(tube([...edge(1).slice(1, -1), ...edge(-1).slice(1, -1)], 0.026, true, 140), { amount: 0.004, scale: 14, grain: 20 });
  });
  const cristae = useShape(() => {
    const points: V[] = [];
    for (let i = 0; i <= 8; i++) {
      const x = -0.34 + i * 0.085, h = half(x) * 0.66, side = i % 2 ? 1 : -1;
      points.push([x - 0.02, side * -h * 0.15, -0.02], [x, side * h, -0.01], [x + 0.035, side * h * 0.9, -0.01]);
    }
    return rough(tube(points, 0.019, false, 220), { amount: 0.004, scale: 18, grain: 30 });
  });
  return (
    <group position={at} rotation={[tilt, 0, turn]} scale={size}>
      <Flesh t={t} id="mitochondrion" shape={outer} look={LOOK.mito} />
      <Flesh t={t} id="mitochondrion" shape={inside} look={LOOK.matrix} />
      <Flesh t={t} id="mitochondrion" shape={rim} look={LOOK.mito} />
      <Flesh t={t} id="mitochondrion" shape={cristae} look={LOOK.crista} />
    </group>
  );
}

/** Rough endoplasmic reticulum: folded membranes wrapped round one side of the nucleus, studded with grains. */
function Reticulum({ t, at, scale = 1 }: T & { at: V; scale?: number }) {
  const { shapes, grains } = useMemo(() => {
    const d = dice(5), shapes: THREE.BufferGeometry[] = [], grains: { at: V; size: number }[] = [];
    for (let k = 0; k < 5; k++) {
      const at = (u: number, v: number) => {
        const a = -1.35 + u * 2.55 - k * 0.04, fold = noise(u * 7 + k * 3, v * 2, k) * 0.075;
        const radius = 0.74 + k * 0.13 + fold;
        const depth = (v - 0.62) * (0.5 - k * 0.04) * Math.sin(Math.PI * Math.min(0.97, 0.06 + u * 0.9));
        return v3(Math.cos(a) * radius, Math.sin(a) * radius * 1.02, depth);
      };
      shapes.push(rough(sheet(at, 90, 8), { amount: 0.012, scale: 8, grain: 16, seed: k }));
      for (let i = 0; i < 70; i++) { const p = at(d(), 0.35 + d() * 0.65); grains.push({ at: [p.x + (d() - 0.5) * 0.05, p.y + (d() - 0.5) * 0.05, p.z + 0.012], size: 0.014 + d() * 0.006 }); }
    }
    return { shapes, grains };
  }, []);
  return (
    <group position={at} scale={scale}>
      {shapes.map((g, i) => <Flesh key={i} t={t} id="er" shape={g} look={LOOK.er} />)}
      <Many t={t} id="er" shape={ball} look={LOOK.ribosome} items={grains} />
    </group>
  );
}

/** A stack of curved, flattened sacs with swollen rims, and small sacs budding off. */
function Golgi({ t, at, turn = 0, size = 1 }: T & { at: V; turn?: number; size?: number }) {
  const sacs = useMemo(() => [0, 1, 2, 3, 4].map((k) => {
    const g = new THREE.SphereGeometry(1, 72, 24), p = g.getAttribute('position');
    const w = 0.52 - Math.abs(k - 2) * 0.055;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const swell = 0.034 * (0.65 + 1.7 * x ** 6);
      p.setXYZ(i, x * w, y * swell + k * 0.105 - x * x * (0.2 + k * 0.018) + noise(x * 3, k, z * 3) * 0.012, z * 0.2 * (1 - 0.25 * x * x));
    }
    return rough(g, { amount: 0.008, scale: 10, grain: 20, seed: k });
  }), []);
  const bubbles = useMemo(() => { const d = dice(23); return Array.from({ length: 14 }, () => ({ at: [(d() < 0.5 ? -1 : 1) * (0.44 + d() * 0.24), -0.15 + d() * 0.65, (d() - 0.5) * 0.25] as V, size: 0.025 + d() * 0.035 })); }, []);
  return (
    <group position={at} rotation={[0.18, 0, turn]} scale={size}>
      {sacs.map((g, i) => <Flesh key={i} t={t} id="golgi" shape={g} look={LOOK.golgi} />)}
      <Many t={t} id="golgi" shape={ball} look={{ ...LOOK.golgi, color: '#f0c768' }} items={bubbles} />
    </group>
  );
}

/** Tiny grains scattered in a flat region, leaving room round the larger organelles. */
function scatter(seed: number, count: number, rx: number, ry: number, z: (x: number, y: number) => number, small: number, large: number) {
  const d = dice(seed);
  return Array.from({ length: count }, () => {
    const a = d() * Math.PI * 2, q = Math.sqrt(d()), x = Math.cos(a) * q * rx, y = Math.sin(a) * q * ry;
    return { at: [x, y, z(x, y) + d() * 0.16] as V, size: small + d() * d() * (large - small) };
  });
}

/* ---------- animal cell ---------- */
/** The irregular outline of the cell, as a multiple of the round shape, at angle `a`. */
const outline = (a: number) => 1 + noise(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7, 0.5) * 0.085;
const dome = (rx: number, ry: number, rz: number) => sheet((u, v) => {
  const a = u * Math.PI * 2, s = Math.sin((v * Math.PI) / 2), k = outline(a);
  return v3(Math.cos(a) * s * rx * k, Math.sin(a) * s * ry * k, -Math.cos((v * Math.PI) / 2) * rz);
}, 160, 44);
/** How deep the floor of the bowl is at a point. */
const floor = (x: number, y: number) => -1.12 * Math.sqrt(Math.max(0, 1 - (x / 2.55) ** 2 - (y / 1.95) ** 2));

function Animal({ t }: T) {
  const outer = useShape(() => rough(dome(2.72, 2.12, 1.36), { amount: 0.035, scale: 3.2, grain: 7 }));
  const inner = useShape(() => rough(dome(2.58, 1.98, 1.18), { amount: 0.045, scale: 3.4, grain: 5.5, shade: 0.55, seed: 8 }));
  const rim = useShape(() => rough(tube(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2, k = outline(a); return [Math.cos(a) * 2.65 * k, Math.sin(a) * 2.05 * k, 0] as V; }), 0.095, true, 360), { amount: 0.012, scale: 7, grain: 14 }));
  const grains = useMemo(() => scatter(9, 700, 2.35, 1.78, floor, 0.012, 0.03), []);
  const sacs = useMemo(() => scatter(41, 55, 2.2, 1.65, (x, y) => floor(x, y) + 0.08, 0.04, 0.14), []);
  const threads = useMemo(() => {
    const d = dice(31);
    return Array.from({ length: 34 }, () => {
      const a = d() * Math.PI * 2, from: V = [Math.cos(a) * 0.9 - 0.35, Math.sin(a) * 0.75, 0];
      const to: V = [Math.cos(a + (d() - 0.5) * 0.8) * 2.35, Math.sin(a + (d() - 0.5) * 0.8) * 1.75, 0];
      const mid: V = [(from[0] + to[0]) / 2 + (d() - 0.5) * 0.5, (from[1] + to[1]) / 2 + (d() - 0.5) * 0.5, 0];
      return tube([from, mid, to].map(([x, y]) => [x, y, floor(x, y) + 0.1] as V), 0.006, false, 40);
    });
  }, []);
  return (
    <group>
      <Flesh t={t} id="membrane" shape={outer} look={LOOK.membrane} />
      <Flesh t={t} id="cytoplasm" shape={inner} look={LOOK.cytoplasm} />
      <Flesh t={t} id="membrane" shape={rim} look={LOOK.membrane} />
      {threads.map((g, i) => <Flesh key={i} t={t} id="cytoplasm" shape={g} look={LOOK.filament} opacity={0.65} />)}
      <Many t={t} id="cytoplasm" shape={ball} look={LOOK.grain} items={grains} />
      <Many t={t} id="vacuole" shape={ball} look={LOOK.sac} items={sacs.slice(0, 14).map((s) => ({ ...s, size: s.size * 0.55 }))} opacity={0.55} />
      <Nucleus t={t} at={[-0.4, 0.05, -0.32]} r={0.72} />
      <Reticulum t={t} at={[-0.4, 0.05, -0.28]} />
      <Mitochondrion t={t} at={[-1.72, 0.78, -0.35]} turn={0.65} size={1.05} />
      <Mitochondrion t={t} at={[0.42, -1.38, -0.3]} turn={-0.18} size={0.98} tilt={-0.15} />
      <Mitochondrion t={t} at={[1.48, 1.05, -0.35]} turn={-0.62} size={0.85} />
      <Mitochondrion t={t} at={[-1.55, -0.98, -0.45]} turn={-0.7} size={0.7} />
      <Golgi t={t} at={[1.62, -0.38, -0.25]} turn={-1.3} />
      {([[-1.72, -0.18, 0.26], [0.55, 1.42, 0.2], [-0.7, -1.42, 0.16]] as const).map(([x, y, r]) => (
        <Vacuole key={x} t={t} at={[x, y, -0.2]} size={[r, r * 0.95, r * 0.8]} seed={x} />
      ))}
    </group>
  );
}

function Vacuole({ t, at, size, seed, opacity = 0.5 }: T & { at: V; size: V; seed: number; opacity?: number }) {
  const shape = useShape(() => { const g = new THREE.SphereGeometry(1, 56, 40); g.scale(...size); return rough(g, { amount: Math.min(...size) * 0.11, scale: 1.8 / Math.min(1, Math.max(...size)), grain: 6, seed }); });
  return <Flesh t={t} id="vacuole" shape={shape} look={LOOK.vacuole} position={at} opacity={opacity} order={3} />;
}

/* ---------- plant cell ---------- */
/** A rounded rectangle's edge, point `u` (0..1) of the way round. */
const roundedRect = (u: number, w: number, h: number, power = 7) => {
  const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  const k = (Math.abs(c) ** power + Math.abs(s) ** power) ** (-1 / power);
  return [c * k * w, s * k * h] as const;
};
/** A tray: the side wall of the cell from the front edge back to the floor. */
const side = (w: number, h: number, depth: number) => sheet((u, v) => { const [x, y] = roundedRect(u, w, h); return v3(x, y, -v * depth); }, 200, 12);
const back = (w: number, h: number, z: number) => sheet((u, v) => { const [x, y] = roundedRect(u, w * v + 0.001, h * v + 0.001); return v3(x, y, z); }, 200, 24);
/** The flat rim between the outer and inner faces of a wall. */
const lip = (w: number, h: number, wIn: number, hIn: number, z: number) => sheet((u, v) => {
  const [x, y] = roundedRect(u, w, h), [ix, iy] = roundedRect(u, wIn, hIn);
  return v3(x + (ix - x) * v, y + (iy - y) * v, z + Math.sin(v * Math.PI) * 0.05);
}, 220, 6);

function Chloroplast({ t, at, turn, size = 1 }: T & { at: V; turn: number; size?: number }) {
  const bowl = (g: number) => sheet((u, v) => {
    const a = u * Math.PI * 2, s = Math.sin((v * Math.PI) / 2);
    return v3(Math.cos(a) * s * 0.44 * g, Math.sin(a) * s * 0.23 * g, -Math.cos((v * Math.PI) / 2) * 0.17 * g);
  }, 56, 16);
  const outer = useShape(() => rough(bowl(1), { amount: 0.008, scale: 10, grain: 24 }));
  const inside = useShape(() => rough(bowl(0.88), { amount: 0.006, scale: 14, grain: 28, seed: 4 }));
  const rim = useShape(() => tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [Math.cos(a) * 0.43, Math.sin(a) * 0.222, 0] as V; }), 0.018, true, 100));
  const disc = useShape(() => rough(new THREE.CylinderGeometry(0.052, 0.052, 0.015, 18), { amount: 0.002, scale: 25, grain: 30 }));
  const stacks = useMemo(() => ([[-0.24, 0.01], [-0.1, -0.07], [0.02, 0.07], [0.15, -0.03], [0.27, 0.04]] as const).flatMap(([x, y]) =>
    [0, 1, 2, 3].map((k) => ({ at: [x, y - 0.034 + k * 0.022, -0.04] as V, size: 1 }))), []);
  const links = useShape(() => tube([[-0.34, -0.02, -0.07], [-0.17, -0.03, -0.06], [-0.03, 0.01, -0.07], [0.09, 0.01, -0.06], [0.22, 0.0, -0.07], [0.35, 0.01, -0.07]], 0.007));
  return (
    <group position={at} rotation={[0, 0, turn]} scale={size}>
      <Flesh t={t} id="chloroplast" shape={outer} look={LOOK.chloro} />
      <Flesh t={t} id="chloroplast" shape={inside} look={LOOK.stroma} />
      <Flesh t={t} id="chloroplast" shape={rim} look={LOOK.chloro} />
      <Flesh t={t} id="chloroplast" shape={links} look={LOOK.grana} />
      <Many t={t} id="chloroplast" shape={disc} look={LOOK.grana} items={stacks} />
    </group>
  );
}

function Plant({ t }: T) {
  const wallOut = useShape(() => rough(side(2.78, 2.08, 1.2), { amount: 0.03, scale: 4, grain: 10 }));
  const wallBack = useShape(() => rough(back(2.78, 2.08, -1.2), { amount: 0.03, scale: 4, grain: 10 }));
  const wallLip = useShape(() => rough(lip(2.78, 2.08, 2.52, 1.82, 0), { amount: 0.018, scale: 9, grain: 16, seed: 3 }));
  const wallIn = useShape(() => rough(side(2.52, 1.82, 1.02), { amount: 0.02, scale: 5, grain: 12, seed: 5 }));
  const memLip = useShape(() => rough(lip(2.53, 1.83, 2.43, 1.73, -0.03), { amount: 0.012, scale: 8, grain: 14 }));
  const memSide = useShape(() => rough(side(2.43, 1.73, 0.94), { amount: 0.025, scale: 4, grain: 9, seed: 6 }));
  const plasm = useShape(() => rough(back(2.45, 1.75, -0.9), { amount: 0.06, scale: 3, grain: 5.5, shade: 0.55, seed: 11 }));
  const grains = useMemo(() => scatter(13, 520, 2.25, 1.58, () => -0.88, 0.012, 0.028), []);
  return (
    <group>
      <Flesh t={t} id="wall" shape={wallOut} look={LOOK.wall} />
      <Flesh t={t} id="wall" shape={wallBack} look={LOOK.wall} />
      <Flesh t={t} id="wall" shape={wallLip} look={{ ...LOOK.wall, color: '#8fb544' }} />
      <Flesh t={t} id="wall" shape={wallIn} look={LOOK.wall} />
      <Flesh t={t} id="membrane" shape={memLip} look={{ ...LOOK.membrane, color: '#dc9aa0' }} />
      <Flesh t={t} id="membrane" shape={memSide} look={{ ...LOOK.membrane, color: '#dc9aa0' }} />
      <Flesh t={t} id="cytoplasm" shape={plasm} look={LOOK.plantPlasm} />
      <Many t={t} id="cytoplasm" shape={ball} look={{ ...LOOK.grain, color: '#6f8a45' }} items={grains} />
      <Vacuole t={t} at={[0.45, -0.02, -0.38]} size={[1.5, 0.98, 0.46]} seed={7} opacity={0.62} />
      <Nucleus t={t} at={[-1.5, -0.68, -0.35]} r={0.54} />
      <Reticulum t={t} at={[-1.5, -0.68, -0.34]} scale={0.7} />
      {([[-1.78, 1.12, 0.5], [-0.66, 1.33, -0.1], [0.55, 1.35, 0.08], [1.68, 1.05, -0.62], [2.02, -0.18, 1.48], [0.98, -1.34, 0.12]] as const).map(([x, y, turn]) => (
        <Chloroplast key={x} t={t} at={[x, y, -0.22]} turn={turn} size={1.02} />
      ))}
      <Mitochondrion t={t} at={[-0.38, -1.36, -0.35]} turn={0.12} size={0.72} />
      <Mitochondrion t={t} at={[-2.0, 0.28, -0.35]} turn={1.35} size={0.66} />
      <Golgi t={t} at={[1.82, -1.18, -0.3]} turn={0.55} size={0.74} />
    </group>
  );
}

const ANCHORS: Record<'animal' | 'plant', Record<string, V>> = {
  animal: { membrane: [-2.66, -0.5, 0.15], cytoplasm: [1.2, 0.42, -0.45], nucleus: [-0.72, 0.28, 0.5], mitochondrion: [-1.72, 0.8, 0.12], er: [0.52, -0.55, 0.05], golgi: [1.75, -0.48, 0.1], vacuole: [-1.72, -0.18, 0.15] },
  plant: { wall: [-2.66, 1.2, 0.1], membrane: [2.44, 0.5, 0.05], cytoplasm: [-1.15, 0.42, -0.4], nucleus: [-1.72, -0.75, 0.3], vacuole: [0.55, 0.0, 0.2], chloroplast: [0.55, 1.35, 0.05], mitochondrion: [-0.38, -1.36, 0.05], er: [-0.78, -0.95, 0], golgi: [1.82, -1.05, 0.05] },
};

function Scene({ children }: { children: ReactNode }) { return <group>{children}</group>; }

export function Cell3D({ kind, chosen, onChoose }: { kind: 'animal' | 'plant'; chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio parts={kind === 'animal' ? ANIMAL : PLANT} anchors={ANCHORS[kind]} chosen={chosen} onChoose={onChoose}
      from={[0.2, 0.2, 1]} radius={3.05} label={`A model of ${kind === 'animal' ? 'an animal' : 'a plant'} cell.`}>
      {(t) => <Scene>{kind === 'animal' ? <Animal t={t} /> : <Plant t={t} />}</Scene>}
    </CodeStage>
  );
}
