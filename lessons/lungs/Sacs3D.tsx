/**
 * Air sacs with their net of tiny blood vessels, built in code: many together, or one cut open with
 * oxygen going into the blood and carbon dioxide coming out. A teaching model, not to scale.
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CodeStage, type CodePart, type Tools } from '../../src/engine/three/CodeStage';
import { dice, organic } from '../../src/engine/three/organic';
import { applyQuality, makeTissueMaterial, quality, type TissueLook } from '../../src/engine/three/tissue';

export type SacView = 'many' | 'one';
export type Gas = 'both' | 'oxygen' | 'carbon';
export const POOR = '#4553a8', RICH = '#cf3a30', O2 = '#5fe3ff', CO2 = '#ffd23f';

const PHOTO = { image: '/img/alveoli.webp', size: [2146, 1460] as [number, number], from: 'lung slice' };

export const SAC_PARTS: Record<SacView, CodePart[]> = {
  many: [
    { id: 'tube', name: 'End of an air tube', text: 'The finest branches of the air tubes end here. Air goes in and out along them.' },
    { id: 'sac', name: 'Air sac (alveolus)', text: 'A tiny bag of air. There are millions, which together give a very large surface.', real: { ...PHOTO, at: [1000, 290], span: 800 } },
    { id: 'poor', name: 'Blood coming in', text: 'Oxygen-poor blood (drawn blue) arrives from the heart.' },
    { id: 'rich', name: 'Blood going out', text: 'Oxygen-rich blood (drawn red) goes back to the heart.' },
  ],
  one: [
    { id: 'sac', name: 'Air inside the sac', text: 'Fresh air brings oxygen here. Carbon dioxide leaves with the air you breathe out.', real: { ...PHOTO, at: [1000, 290], span: 800 } },
    { id: 'wall', name: 'Thin wall', text: 'The wall of the sac is very thin, so gases can pass through it. (It is drawn thicker here.)', real: { ...PHOTO, at: [790, 345], span: 340 } },
    { id: 'vessel', name: 'Tiny blood vessel', text: 'A capillary wraps round the sac. Many such vessels cover every air sac.' },
    { id: 'cell', name: 'Red blood cell', text: 'It takes up oxygen. Its red pigment (haemoglobin) holds oxygen.' },
  ],
};

const wallLook: TissueLook = { color: '#e5a29c', roughness: 0.42, clearcoat: 0.6, sheen: 0.4, sheenColor: '#ffe0da', rim: 0.35, rimColor: '#ff9a88', ao: 0.8, mottle: 0.35, mottleTint: '#b86a70' };
const innerLook: TissueLook = { ...wallLook, color: '#c9736f', clearcoat: 0.75, ao: 0.85 };
const tubeLook: TissueLook = { ...wallLook, color: '#d59384' };

function useTissue(look: TissueLook) {
  const invalidate = useThree((s) => s.invalidate);
  const material = useMemo(() => makeTissueMaterial(look, true), [look]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => quality.subscribe((l) => { applyQuality(material, l); invalidate(); }), [material, invalidate]);
  return material;
}
/** Lights up the chosen part and fades the others, on a material of its own. */
function paint(material: THREE.MeshStandardMaterial, colour: string, id: string, tools: Tools) {
  material.color.copy(tools.tone(colour, id));
  material.emissive.set(tools.chosen === id ? '#ffb020' : '#000000');
  material.emissiveIntensity = tools.glow(id);
}

/** A tube whose colour runs from `from` to `to` along its length. */
function vessel(points: THREE.Vector3[], radius: number, from: string, to: string, segments = 80) {
  const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 10, false);
  const a = new THREE.Color(from), b = new THREE.Color(to), uv = geometry.getAttribute('uv');
  const colours = new Float32Array(uv.count * 3);
  for (let i = 0; i < uv.count; i++) {
    const c = a.clone().lerp(b, THREE.MathUtils.smoothstep(uv.getX(i), 0.22, 0.78));
    colours.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return geometry;
}

/* ---------------- many sacs ---------------- */
const SACS: [number, number, number, number][] = [
  [-1.25, 0.35, 0.35, 0.92], [0.15, 0.1, 0.85, 1], [1.35, 0.4, 0.15, 0.9], [-0.7, -1.05, 0.3, 0.95], [0.85, -1.1, 0.35, 0.93],
  [0.05, 0.75, -0.65, 0.9], [-1.35, -0.25, -0.65, 0.8], [1.3, -0.35, -0.7, 0.82], [0.05, -0.7, -0.8, 0.9], [0.1, -1.85, -0.15, 0.7],
];
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function Many({ tools }: { tools: Tools }) {
  const shapes = useMemo(() => {
    const sacs = SACS.map(([x, y, z, r], i) => organic(new THREE.SphereGeometry(r, 56, 44), { amount: 0.09, scale: 1.9, grain: 5, shade: 0.45, seed: i * 7 }).translate(x, y, z));
    const tube = organic(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, 3, -0.5), v3(-0.15, 2.1, -0.25), v3(0, 1.25, 0), v3(0, 0.35, -0.1)]), 60, 0.36, 24), { amount: 0.04, scale: 4, seed: 3 });
    // The net: short vessels lying on each sac, running from the blue side to the red side.
    const random = dice(11), poor: THREE.BufferGeometry[] = [], rich: THREE.BufferGeometry[] = [];
    SACS.forEach(([x, y, z, r], i) => {
      const centre = v3(x, y, z);
      for (let k = 0; k < 7; k++) {
        const tilt = (k - 3) * 0.36 + (random() - 0.5) * 0.2, spin = (random() - 0.5) * 0.7;
        const points = Array.from({ length: 13 }, (_, j) => {
          const a = -1.5 + (j / 12) * 3;
          const wave = Math.sin(j * 1.9 + k + i) * 0.1;
          return v3(Math.sin(a) * Math.cos(tilt + wave), Math.sin(tilt + wave), Math.cos(a) * Math.cos(tilt + wave)).applyAxisAngle(v3(0, 0, 1), spin * 0.5).multiplyScalar(r * 1.035).add(centre);
        });
        const mid = Math.floor(points.length / 2);
        poor.push(vessel(points.slice(0, mid + 1), 0.028, POOR, '#8a3f76', 30));
        rich.push(vessel(points.slice(mid), 0.028, '#8a3f76', RICH, 30));
      }
    });
    const inlet = vessel([v3(-3.2, 1.7, -0.2), v3(-2.3, 1.15, 0.35), v3(-1.75, 0.55, 0.9), v3(-1.35, -0.35, 1.2), v3(-0.75, -0.95, 1.2)], 0.15, POOR, POOR);
    const outlet = vessel([v3(0.85, -1.15, 1.25), v3(1.45, -0.4, 1.1), v3(1.9, 0.45, 0.75), v3(2.45, 1.1, 0.3), v3(3.2, 1.7, -0.2)], 0.15, RICH, RICH);
    return { sacs, tube, poor, rich, inlet, outlet };
  }, []);
  useEffect(() => () => { [shapes.tube, shapes.inlet, shapes.outlet, ...shapes.sacs, ...shapes.poor, ...shapes.rich].forEach((g) => g.dispose()); }, [shapes]);
  const wall = useTissue(wallLook), duct = useTissue(tubeLook);
  const blood = useMemo(() => ({
    poor: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }),
    rich: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }),
  }), []);
  useEffect(() => () => { blood.poor.dispose(); blood.rich.dispose(); }, [blood]);
  paint(wall, wallLook.color, 'sac', tools);
  paint(duct, tubeLook.color, 'tube', tools);
  paint(blood.poor, '#ffffff', 'poor', tools);
  paint(blood.rich, '#ffffff', 'rich', tools);
  return (
    <group position={[0, -0.35, 0]}>
      <group {...tools.pick('sac')}>{shapes.sacs.map((g, i) => <mesh key={i} geometry={g} material={wall} />)}</group>
      <mesh geometry={shapes.tube} material={duct} {...tools.pick('tube')} />
      <group {...tools.pick('poor')}>{[...shapes.poor, shapes.inlet].map((g, i) => <mesh key={i} geometry={g} material={blood.poor} />)}</group>
      <group {...tools.pick('rich')}>{[...shapes.rich, shapes.outlet].map((g, i) => <mesh key={i} geometry={g} material={blood.rich} />)}</group>
    </group>
  );
}

/* ---------------- one sac, cut open ---------------- */
const R = 1.6, OPEN = 0.98, TRACK = 1.24;
/** A point on the ball at angle `a` from the viewer and `b` round the opening. */
const on = (r: number, a: number, b: number) => v3(r * Math.sin(a) * Math.cos(b), r * Math.sin(a) * Math.sin(b), r * Math.cos(a));
/** The vessel that passes under the opening, from left to right. */
const PATH = [v3(-3, 0.75, 0.2), v3(-2.25, 0.2, 0.55), ...Array.from({ length: 9 }, (_, i) => on(R + 0.2, TRACK, Math.PI * (1.04 + (i / 8) * 0.92))), v3(2.25, 0.2, 0.55), v3(3, 0.75, 0.2)];
const GASES = 12;

/** A red blood cell: a disc dented on both sides. */
function disc() {
  const outline = Array.from({ length: 24 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 23) * Math.PI, x = Math.cos(a);
    return new THREE.Vector2(Math.max(0.001, x * 0.13), Math.sin(a) * (0.025 + 0.035 * Math.min(1, x * x * 1.6)));
  });
  return organic(new THREE.LatheGeometry(outline, 24), { amount: 0.004, scale: 9, seed: 5 });
}

function One({ tools, gas, playing }: { tools: Tools; gas: Gas; playing: boolean }) {
  const shapes = useMemo(() => {
    const cap = (r: number, seed: number, amount: number) => organic(new THREE.SphereGeometry(r, 80, 56, 0, Math.PI * 2, OPEN, Math.PI - OPEN).rotateX(Math.PI / 2), { amount, scale: 2.2, grain: 6, shade: 0.35, seed });
    const outer = cap(R, 2, 0.05), inner = cap(R - 0.13, 2, 0.045);
    const rim = organic(new THREE.TorusGeometry((R - 0.065) * Math.sin(OPEN), 0.075, 16, 120).translate(0, 0, (R - 0.065) * Math.cos(OPEN)), { amount: 0.02, scale: 5, seed: 4 });
    const duct = organic(new THREE.CylinderGeometry(0.34, 0.5, 1.2, 28, 12, true).translate(0, R + 0.4, -0.35), { amount: 0.04, scale: 3, seed: 8 });
    const main = vessel(PATH, 0.23, POOR, RICH, 160);
    const net = Array.from({ length: 5 }, (_, k) => {
      const a = 1.75 + k * 0.24;
      return vessel(Array.from({ length: 12 }, (_, i) => on(R * 1.025, a + Math.sin(i * 1.7 + k) * 0.08, Math.PI * (1.02 + (i / 11) * 0.96) + (k % 2) * 0.05)), 0.035, POOR, RICH, 60);
    });
    const upper = Array.from({ length: 4 }, (_, k) => vessel(Array.from({ length: 12 }, (_, i) => on(R * 1.025, 1.25 + k * 0.36 + Math.sin(i * 2.1 + k) * 0.09, Math.PI * (0.04 + (i / 11) * 0.92))).reverse(), 0.032, POOR, RICH, 60));
    return { outer, inner, rim, duct, main, net: [...net, ...upper], cell: disc(), dot: new THREE.SphereGeometry(0.062, 14, 10), curve: new THREE.CatmullRomCurve3(PATH) };
  }, []);
  useEffect(() => () => { [shapes.outer, shapes.inner, shapes.rim, shapes.duct, shapes.main, shapes.cell, shapes.dot, ...shapes.net].forEach((g) => g.dispose()); }, [shapes]);
  const outer = useTissue(wallLook), inner = useTissue(innerLook), rim = useTissue(wallLook);
  const own = useMemo(() => ({
    blood: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, transparent: true, opacity: 0.48, depthWrite: false }),
    net: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }),
    cell: new THREE.MeshStandardMaterial({ roughness: 0.35 }),
    // Drawn over everything, so a dot stays in sight while it crosses the wall.
    o2: new THREE.MeshStandardMaterial({ color: O2, emissive: O2, emissiveIntensity: 0.45, roughness: 0.3, transparent: true, depthTest: false }),
    co2: new THREE.MeshStandardMaterial({ color: CO2, emissive: CO2, emissiveIntensity: 0.3, roughness: 0.3, transparent: true, depthTest: false }),
  }), []);
  useEffect(() => () => { Object.values(own).forEach((m) => m.dispose()); }, [own]);
  paint(outer, wallLook.color, 'wall', tools);
  paint(rim, '#f0bcb2', 'wall', tools);
  paint(inner, innerLook.color, 'sac', tools);
  paint(own.blood, '#ffffff', 'vessel', tools);
  paint(own.net, '#ffffff', 'vessel', tools);

  const cells = useRef<THREE.InstancedMesh>(null), oxygen = useRef<THREE.InstancedMesh>(null), carbon = useRef<THREE.InstancedMesh>(null);
  const time = useRef(3.3);
  const gases = useMemo(() => {
    const random = dice(23);
    const some = (from: number, to: number) => Array.from({ length: GASES }, (_, i) => ({
      air: v3((random() - 0.5) * 1.5, -0.2 + random() * 0.9, 0.15 + random() * 0.75),
      blood: shapes.curve.getPointAt(from + ((to - from) * (i + random() * 0.6)) / GASES),
      offset: (i * 0.618) % 1,
    }));
    return { oxygen: some(0.26, 0.6), carbon: some(0.38, 0.76) };
  }, [shapes]);
  const N = 16;
  useFrame((state, dt) => {
    if (playing) time.current += Math.min(dt, 0.05);
    const t = time.current, at = new THREE.Object3D(), tangent = new THREE.Vector3();
    const dark = new THREE.Color('#6d1c38'), bright = new THREE.Color('#ee3b2e');
    for (let i = 0; i < N; i++) {
      const u = (t * 0.045 + i / N) % 1;
      shapes.curve.getPointAt(u, at.position);
      shapes.curve.getTangentAt(u, tangent);
      at.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      at.rotateX(0.9 + Math.sin(i * 3.1) * 0.35); at.rotateY(i);
      at.updateMatrix(); cells.current!.setMatrixAt(i, at.matrix);
      const c = dark.clone().lerp(bright, THREE.MathUtils.smoothstep(u, 0.22, 0.78));
      if (tools.chosen && tools.chosen !== 'cell') c.lerp(new THREE.Color('#33413a'), 0.45);
      cells.current!.setColorAt(i, c);
    }
    cells.current!.instanceMatrix.needsUpdate = true;
    if (cells.current!.instanceColor) cells.current!.instanceColor.needsUpdate = true;
    const drift = (mesh: THREE.InstancedMesh, list: typeof gases.oxygen, inwards: boolean) => {
      at.quaternion.identity();
      list.forEach((g, i) => {
        const u = (t * 0.22 + g.offset) % 1;
        at.position.copy(inwards ? g.air : g.blood).lerp(inwards ? g.blood : g.air, u);
        at.scale.setScalar(Math.min(1, Math.sin(Math.PI * u) * 2.4));
        at.updateMatrix(); mesh.setMatrixAt(i, at.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      at.scale.setScalar(1);
    };
    drift(oxygen.current!, gases.oxygen, true);
    drift(carbon.current!, gases.carbon, false);
    state.gl.domElement.dataset.time = t.toFixed(2);
    state.gl.domElement.dataset.gas = gas;
    if (playing) state.invalidate();
  });
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [playing, gas, invalidate]);

  return (
    <group position={[0, -0.15, 0]}>
      <mesh geometry={shapes.outer} material={outer} {...tools.pick('wall')} />
      <mesh geometry={shapes.inner} material={inner} {...tools.pick('sac')} />
      <mesh geometry={shapes.rim} material={rim} {...tools.pick('wall')} />
      <mesh geometry={shapes.duct} material={outer} />
      {shapes.net.map((g, i) => <mesh key={i} geometry={g} material={own.net} {...tools.pick('vessel')} />)}
      <instancedMesh ref={cells} args={[shapes.cell, own.cell, N]} frustumCulled={false} {...tools.pick('cell')} />
      <mesh geometry={shapes.main} material={own.blood} renderOrder={3} {...tools.pick('vessel')} />
      <instancedMesh ref={oxygen} args={[shapes.dot, own.o2, GASES]} frustumCulled={false} renderOrder={5} visible={gas !== 'carbon'} />
      <instancedMesh ref={carbon} args={[shapes.dot, own.co2, GASES]} frustumCulled={false} renderOrder={5} visible={gas !== 'oxygen'} />
    </group>
  );
}

const ANCHORS: Record<SacView, Record<string, [number, number, number]>> = {
  many: { tube: [-0.1, 1.75, 0.15], sac: [0.15, 0.2, 1.9], poor: [-2.3, 0.8, 0.5], rich: [2.45, 0.75, 0.45] },
  one: {
    sac: [-0.35, 0.45, 0.35],
    wall: on(R, OPEN, Math.PI * 0.2).add(v3(0, -0.15, 0)).toArray(),
    vessel: [-2.25, 0.05, 0.75],
    cell: PATH[7]!.clone().add(v3(0.1, -0.15, 0.1)).toArray(),
  },
};

export function Sacs3D({ view, gas, playing, chosen, onChoose }: { view: SacView; gas: Gas; playing: boolean; chosen: string | null; onChoose: (id: string | null) => void }) {
  return (
    <CodeStage studio key={view} parts={SAC_PARTS[view]} anchors={ANCHORS[view]} chosen={chosen} onChoose={onChoose}
      from={view === 'one' ? [0.05, 0.12, 1] : [0.15, 0.1, 1]} radius={view === 'one' ? 2.75 : 3}
      label={view === 'one' ? 'A model of one air sac cut open, with a blood vessel round it.' : 'A model of a bunch of air sacs covered in tiny blood vessels.'}>
      {(tools) => (view === 'one' ? <One tools={tools} gas={gas} playing={playing} /> : <Many tools={tools} />)}
    </CodeStage>
  );
}
