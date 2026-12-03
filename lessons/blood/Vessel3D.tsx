/**
 * A small blood vessel cut open, with red cells, white cells and platelets flowing through pale plasma.
 * With `clot` given, the wall has a tiny gap that leaks and is plugged. A teaching model, not a photo:
 * the cells are fewer than in real blood and sizes are only roughly right.
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Tools } from '../../src/engine/three/CodeStage';
import { dice, organic } from '../../src/engine/three/organic';
import { applyQuality, makeTissueMaterial, quality, type TissueLook } from '../../src/engine/three/tissue';
import type { ClotState } from './blood';
import { INNER, LENGTH, LOOKS, OPEN, OUTER, platelet, redCell, vesselShapes, whiteCell, type Gap } from './cells';

const GAP: Gap = { half: 0.62, from: OPEN - 0.02, to: 2.05 };
const GAP_ANGLE = (OPEN + GAP.to) / 2;
const RED = 230, PLATE = 46, ESCAPE = 26, PLUG = 70, CAUGHT = 16;

function useTissue(look: TissueLook) {
  const invalidate = useThree((s) => s.invalidate);
  const material = useMemo(() => makeTissueMaterial(look, true), [look]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => quality.subscribe((l) => { applyQuality(material, l); invalidate(); }), [material, invalidate]);
  return material;
}

interface Drifter { x: number; y: number; z: number; speed: number; size: number; turn: THREE.Euler; spin: number }
/** Places cells inside the tube. They move faster in the middle than near the wall. */
function drifters(n: number, seed: number, size: number, reach: number): Drifter[] {
  const d = dice(seed);
  return Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt(d()) * reach, a = d() * Math.PI * 2;
    return {
      x: ((i + d() * 0.8) / n) * LENGTH, y: Math.sin(a) * r, z: Math.cos(a) * r,
      speed: 1.15 - 0.6 * (r / reach) ** 2, size: size * (0.9 + d() * 0.2),
      turn: new THREE.Euler(d() * 6.3, d() * 6.3, d() * 6.3), spin: (d() - 0.5) * 0.7,
    };
  });
}

const WHITES: Drifter[] = [[2.5, -0.55, 0.65], [4.9, 0.4, 0.15], [6.5, -0.7, -0.35], [0.7, 0.5, -0.55]]
  .map(([x, y, z], i) => ({ x: x!, y: y!, z: z!, speed: 0.62, size: 0.36, turn: new THREE.Euler(i, i * 2, 0), spin: 0.25 }));

/** A place across the gap, by its two directions (-1 to 1 along the vessel and round it). */
const spot = (u: number, v: number, lift: number) => {
  const a = GAP_ANGLE + v * ((GAP.to - GAP.from) / 2), r = INNER + 0.16 + lift;
  return new THREE.Vector3(u * GAP.half, Math.sin(a) * r, Math.cos(a) * r);
};

export function VesselScene({ tools, playing, pace, clot }: { tools: Tools; playing: boolean; pace: number; clot?: ClotState }) {
  const leaky = !!clot;
  const shapes = useMemo(() => ({ ...vesselShapes(leaky ? GAP : undefined), red: redCell(), white: whiteCell(), plate: platelet() }), [leaky]);
  useEffect(() => () => { [shapes.inner, shapes.outer, shapes.red, shapes.white, shapes.plate, ...shapes.faces.flat()].forEach((g) => g.dispose()); }, [shapes]);
  const lining = useTissue(LOOKS.lining), muscle = useTissue(LOOKS.muscle), coat = useTissue(LOOKS.coat);
  const red = useTissue(LOOKS.red), white = useTissue(LOOKS.white), plate = useTissue(LOOKS.platelet);
  const threadMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2e3c4', roughness: 0.5, emissive: '#6b5530', emissiveIntensity: 0.25 }), []);
  useEffect(() => () => threadMat.dispose(), [threadMat]);
  const paint = (m: THREE.MeshPhysicalMaterial, colour: string, id: string) => {
    m.color.copy(tools.tone(colour, id));
    m.emissive.set(tools.chosen === id ? '#ffb020' : '#000000');
    m.emissiveIntensity = tools.glow(id);
  };
  paint(lining, LOOKS.lining.color, 'wall'); paint(muscle, LOOKS.muscle.color, 'wall'); paint(coat, LOOKS.coat.color, 'wall');
  paint(red, LOOKS.red.color, 'red'); paint(white, LOOKS.white.color, 'white'); paint(plate, LOOKS.platelet.color, 'platelet');

  const flow = useMemo(() => ({ red: drifters(RED, 17, 0.215, 1.27), plate: drifters(PLATE, 31, 0.085, 1.34) }), []);
  const wound = useMemo(() => {
    const d = dice(53);
    // Platelets gather from the rim of the gap inwards.
    const plug = Array.from({ length: PLUG }, () => ({ u: d() * 2 - 1, v: d() * 2 - 1, lift: (d() - 0.5) * 0.2, turn: [d() * 6, d() * 6, d() * 6] as const, size: 0.11 + d() * 0.05 }))
      .sort((a, b) => Math.max(Math.abs(b.u), Math.abs(b.v)) - Math.max(Math.abs(a.u), Math.abs(a.v)))
      .map((p) => ({ ...p, at: spot(p.u, p.v, p.lift) }));
    const threads = Array.from({ length: 34 }, (_, i) => {
      const across = i % 2 === 0, a = d() * 2 - 1, b = d() * 2 - 1;
      const points = Array.from({ length: 6 }, (_, j) => {
        const t = -1.15 + (j / 5) * 2.3, side = a + (b - a) * (j / 5) + (d() - 0.5) * 0.25;
        return spot(across ? t : side, across ? side : t, -0.04 + d() * 0.16);
      });
      return organic(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 30, 0.011 + d() * 0.008, 6), { amount: 0.004, scale: 8 });
    });
    const caught = Array.from({ length: CAUGHT }, () => ({ at: spot((d() * 2 - 1) * 0.8, (d() * 2 - 1) * 0.8, -0.1 + d() * 0.12), turn: [d() * 6, d() * 6, d() * 6] as const }));
    const escape = Array.from({ length: ESCAPE }, () => ({ u: (d() - 0.5) * 1.3, v: (d() - 0.5) * 0.9, drift: (d() - 0.5) * 1.6, depth: (d() - 0.5) * 0.8, phase: d(), turn: [d() * 6, d() * 6, d() * 6] as const }));
    return { plug, threads, caught, escape };
  }, []);
  useEffect(() => () => wound.threads.forEach((g) => g.dispose()), [wound]);

  const redRef = useRef<THREE.InstancedMesh>(null), whiteRef = useRef<THREE.InstancedMesh>(null), plateRef = useRef<THREE.InstancedMesh>(null);
  const outRef = useRef<THREE.InstancedMesh>(null), plugRef = useRef<THREE.InstancedMesh>(null), caughtRef = useRef<THREE.InstancedMesh>(null);
  // Cells further back are shaded darker, which gives the tube its depth.
  useLayoutEffect(() => {
    const shade = new THREE.Color();
    const dim = (mesh: THREE.InstancedMesh | null, list: Drifter[]) => {
      if (!mesh) return;
      list.forEach((c, i) => mesh.setColorAt(i, shade.setScalar(0.3 + 0.7 * THREE.MathUtils.smoothstep(c.z, -1.1, 0.9))));
      mesh.instanceColor!.needsUpdate = true;
    };
    dim(redRef.current, flow.red); dim(whiteRef.current, WHITES); dim(plateRef.current, flow.plate);
  }, [flow]);
  const time = useRef(0);
  const clock = useRef(2);
  useFrame((state, dt) => {
    const step = playing ? Math.min(dt, 0.05) : 0;
    time.current += step * pace; clock.current += step;
    const t = time.current, o = new THREE.Object3D();
    const move = (mesh: THREE.InstancedMesh | null, list: Drifter[]) => {
      if (!mesh) return;
      list.forEach((c, i) => {
        const x = ((c.x + t * c.speed) % LENGTH) - LENGTH / 2;
        o.position.set(x, c.y, c.z);
        o.rotation.set(c.turn.x + t * c.spin, c.turn.y + t * c.spin * 0.6, c.turn.z);
        // Cells shrink away at the two ends, so none pops in or out.
        o.scale.setScalar(c.size * THREE.MathUtils.smoothstep(LENGTH / 2 - Math.abs(x), 0, 0.35));
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    move(redRef.current, flow.red);
    move(whiteRef.current, WHITES);
    move(plateRef.current, flow.plate);
    const put = (mesh: THREE.InstancedMesh, i: number, at: THREE.Vector3, turn: readonly [number, number, number], size: number) => {
      o.position.copy(at); o.rotation.set(...turn); o.scale.setScalar(size); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    };
    if (clot && outRef.current && plugRef.current && caughtRef.current) {
      const out = outRef.current, n = Math.round(clot.leak * ESCAPE);
      wound.escape.forEach((e, i) => {
        const u = (clock.current * 0.28 * (0.4 + clot.leak) + e.phase) % 1;
        const at = spot(e.u * 0.8, e.v, -0.35).lerp(spot(e.u * 0.8, e.v, 0.2 + u * 1.2), Math.min(1, u * 1.6));
        at.x += e.drift * u * u; at.z += e.depth * u * u;
        put(out, i, at, [e.turn[0] + u * 2, e.turn[1], e.turn[2]], i < n ? 0.2 * Math.min(1, u * 6, (1 - u) * 3) : 0);
      });
      wound.plug.forEach((p, i) => put(plugRef.current!, i, p.at, p.turn, i < clot.plug * PLUG ? p.size : 0));
      wound.caught.forEach((c, i) => put(caughtRef.current!, i, c.at, c.turn, i < Math.round(clot.caught * CAUGHT) ? 0.2 : 0));
      for (const m of [out, plugRef.current, caughtRef.current]) m.instanceMatrix.needsUpdate = true;
    }
    state.gl.domElement.dataset.time = t.toFixed(2);
    if (playing) state.invalidate();
  });
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [playing, pace, clot, invalidate]);

  return (
    <group position={[0, clot ? -0.25 : 0, 0]}>
      <group {...tools.pick('wall')}>
        <mesh geometry={shapes.inner} material={lining} />
        <mesh geometry={shapes.outer} material={coat} />
        {shapes.faces.map((band, i) => band.map((g, j) => <mesh key={`${i}-${j}`} geometry={g} material={[lining, muscle, coat][i]} />))}
      </group>
      <instancedMesh ref={redRef} args={[shapes.red, red, RED]} frustumCulled={false} {...tools.pick('red')} />
      <instancedMesh ref={whiteRef} args={[shapes.white, white, WHITES.length]} frustumCulled={false} {...tools.pick('white')} />
      <instancedMesh ref={plateRef} args={[shapes.plate, plate, PLATE]} frustumCulled={false} {...tools.pick('platelet')} />
      {/* Plasma: a faint straw-coloured liquid filling the tube. */}
      <mesh rotation={[0, 0, Math.PI / 2]} renderOrder={4} {...tools.pick('plasma')}>
        <cylinderGeometry args={[INNER - 0.05, INNER - 0.05, LENGTH - 0.1, 64, 1, true]} />
        <meshStandardMaterial color="#f0c25a" transparent depthWrite={false} roughness={0.15} opacity={tools.chosen === 'plasma' ? 0.32 : 0.08} emissive="#a06a10" emissiveIntensity={tools.chosen === 'plasma' ? 0.5 : 0.15} />
      </mesh>
      {clot && (
        <>
          <instancedMesh ref={outRef} args={[shapes.red, red, ESCAPE]} frustumCulled={false} />
          <instancedMesh ref={plugRef} args={[shapes.plate, plate, PLUG]} frustumCulled={false} />
          <instancedMesh ref={caughtRef} args={[shapes.red, red, CAUGHT]} frustumCulled={false} />
          {wound.threads.map((g, i) => <mesh key={i} geometry={g} material={threadMat} visible={i < Math.round(clot.threads * wound.threads.length)} />)}
        </>
      )}
    </group>
  );
}

const face = (OUTER + INNER) / 2;
export const VESSEL_ANCHORS: Record<string, [number, number, number]> = {
  red: [-1.35, 0.15, 1.2], white: [-0.35, -0.55, 1.1], platelet: [0.95, 0.55, 1.1], plasma: [1.85, -0.25, 1.35], wall: [0, -face * Math.sin(OPEN), face * Math.cos(OPEN)],
};
