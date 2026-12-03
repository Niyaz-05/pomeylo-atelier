/**
 * A see-through chest of real anatomy that breathes: ribs, breastbone, backbone, diaphragm, heart,
 * lungs and air tubes (public/models/chest.glb, see make-chest.mjs). Small lights run along the air
 * tubes the way the air is going.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lighting } from '../../src/engine/three/Lighting';
import { applyQuality, hasTissueData, makeTissueMaterial, quality, type TissueLook, type TissueMaterial } from '../../src/engine/three/tissue';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import streams from './airstreams.json';
import { airwayShift, diaphragmShift, directionAt, directionOf, levelAt, lungShift, ribShift, type Direction, type Pace, type Vec } from './breathing';

export type Side = 'front' | 'side';
export interface Breath { level: number; direction: Direction }

interface Props {
  pace: Pace | 'hand';
  /** Used when breathing by hand, 0 to 1. */
  hand: number;
  playing: boolean;
  view: Side;
  xray: boolean;
  onCloseXray: () => void;
  onBreath: (breath: Breath) => void;
}

const LOOKS: Record<string, TissueLook> = {
  ribs: { color: '#e3d3b0', roughness: 0.55, clearcoat: 0.25, sheen: 0.2, rim: 0.25, rimColor: '#fff0d0', ao: 0.8, mottle: 0.2, mottleTint: '#b99d78' },
  'rib-cartilage': { color: '#d5dcd6', roughness: 0.4, clearcoat: 0.55, sheen: 0.2, rim: 0.2, ao: 0.7, mottle: 0.1 },
  sternum: { color: '#e3d3b0', roughness: 0.55, clearcoat: 0.25, rim: 0.2, ao: 0.8, mottle: 0.2, mottleTint: '#b99d78' },
  spine: { color: '#d6c29c', roughness: 0.6, clearcoat: 0.2, rim: 0.15, ao: 0.85, mottle: 0.25, mottleTint: '#a58a66' },
  'collar-bones': { color: '#e3d3b0', roughness: 0.55, clearcoat: 0.25, rim: 0.2, ao: 0.8 },
  diaphragm: { color: '#a4453a', roughness: 0.45, clearcoat: 0.55, sheen: 0.35, sheenColor: '#ffc9bd', rim: 0.4, rimColor: '#ff7a60', ao: 0.7, mottle: 0.25, mottleTint: '#74302a' },
  heart: { color: '#8f3b33', roughness: 0.45, clearcoat: 0.5, rim: 0.25, ao: 0.8 },
  'right-lung': { color: '#d9706f', roughness: 0.5, clearcoat: 0.3, sheen: 0.35, sheenColor: '#ffd9d2', rim: 0.5, rimColor: '#ff8a7a', ao: 0.7, mottle: 0.45, mottleTint: '#6e5560' },
  'left-lung': { color: '#d9706f', roughness: 0.5, clearcoat: 0.3, sheen: 0.35, sheenColor: '#ffd9d2', rim: 0.5, rimColor: '#ff8a7a', ao: 0.7, mottle: 0.45, mottleTint: '#6e5560' },
  airways: { color: '#c97c6e', roughness: 0.45, clearcoat: 0.5, rim: 0.25, ao: 0.7 },
  'airway-cartilage': { color: '#f1eadb', roughness: 0.42, clearcoat: 0.55, rim: 0.15, ao: 0.7 },
};
/** How solid each part is drawn, and the order in which the see-through ones are laid over each other. */
const SOLID: Record<string, [number, number]> = {
  diaphragm: [0.93, 4], 'right-lung': [0.72, 2], 'left-lung': [0.72, 2], ribs: [0.36, 5], 'rib-cartilage': [0.28, 5], sternum: [0.26, 5], 'collar-bones': [0.36, 5], spine: [1, 0], heart: [0.85, 0],
};
type Shift = (x: number, y: number, z: number, level: number) => Vec;
const SHIFT: Record<string, Shift> = {
  ribs: ribShift, 'rib-cartilage': ribShift, sternum: ribShift, skin: ribShift,
  diaphragm: diaphragmShift, 'right-lung': lungShift, 'left-lung': lungShift, airways: airwayShift, 'airway-cartilage': airwayShift,
};

/** Glass skin of the chest: clear face on, visible at the edges, fading away at the cut ends. */
const skinMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main() { vP = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); float end = smoothstep(1.045, 1.13, vP.y) * (1.0 - smoothstep(1.49, 1.565, vP.y)) * (1.0 - smoothstep(0.155, 0.197, abs(vP.x))); gl_FragColor = vec4(uColour, (0.05 + 0.55 * pow(edge, 2.4)) * end);\n#include <colorspace_fragment>\n}',
});

const PER_PATH = 9;
const VIEWS: Record<Side, Vec> = { front: [0, 0.04, 1], side: [1, 0.04, 0.12] };
const CENTRE = new THREE.Vector3(0, 1.295, 0.01);
/** Where the X-ray circle points: the top of the right half of the diaphragm. */
const DOME: Vec = [-0.062, 1.262, 0.045];

interface Found { x: number; y: number }

function Chest({ pace, hand, playing, view, onBreath, onSpot, level }: Props & { onSpot: (spot: Found | null) => void; level: MutableRefObject<number> }) {
  const gltf = useLoader(GLTFLoader, '/models/chest.glb');
  const { camera, size, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  const model = useMemo(() => {
    const items: { name: string; geometry: THREE.BufferGeometry; rest: Float32Array; material: THREE.Material }[] = [];
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const geometry = o.geometry.clone() as THREE.BufferGeometry;
      const rest = (geometry.getAttribute('position').array as Float32Array).slice();
      let material: THREE.Material;
      if (o.name === 'skin') material = skinMaterial();
      else {
        const m = makeTissueMaterial(LOOKS[o.name]!, hasTissueData(o));
        const opacity = SOLID[o.name]?.[0] ?? 1;
        m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = !m.transparent || o.name === 'diaphragm';
        material = m;
      }
      items.push({ name: o.name, geometry, rest, material });
    });
    // The lungs first mark how near their front surface is, so that only that surface is tinted: clear, not muddy.
    const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
    // A faint copy of the diaphragm stays where it was after breathing out, to compare with.
    const ghost = new THREE.MeshBasicMaterial({ color: '#c98a00', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    const curves = (streams as Vec[][]).map((points) => new THREE.CatmullRomCurve3([[points[0]![0], points[0]![1] + 0.07, points[0]![2] + 0.012] as Vec, ...points].map((p) => new THREE.Vector3(...p)), false, 'centripetal'));
    return { items, depth, ghost, curves };
  }, [gltf]);
  useEffect(() => () => { model.items.forEach((i) => { i.geometry.dispose(); i.material.dispose(); }); model.depth.dispose(); model.ghost.dispose(); }, [model]);
  useEffect(() => quality.subscribe((l) => { model.items.forEach((i) => { if (i.name !== 'skin') applyQuality(i.material as TissueMaterial, l); }); invalidate(); }), [model, invalidate]);

  // Air: a small ball for each light on each path.
  const dots = useRef<THREE.InstancedMesh>(null);
  const dotShape = useMemo(() => ({ geometry: new THREE.SphereGeometry(0.0022, 8, 6), material: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthTest: false, toneMapped: false }) }), []);
  useEffect(() => () => { dotShape.geometry.dispose(); dotShape.material.dispose(); }, [dotShape]);

  const clock = useRef(0), travelled = useRef(0), shown = useRef(-1), said = useRef(''), still = useRef(0);
  useEffect(() => { clock.current = 0; invalidate(); }, [pace, invalidate]);
  useEffect(() => invalidate(), [hand, playing, invalidate]);

  // Far enough to hold the chest, looking from the front or from the body's left.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const tall = 0.45, wide = view === 'front' ? 0.37 : 0.33;
    const distance = Math.max(tall / 2 / tan, wide / 2 / (tan * (size.width / size.height))) + 0.08;
    camera.position.copy(CENTRE).addScaledVector(new THREE.Vector3(...VIEWS[view]).normalize(), distance);
    controls?.target.copy(CENTRE);
    controls?.update();
    invalidate();
  }, [camera, controls, view, size.width, size.height, invalidate]);

  const last = useRef('');
  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    const before = level.current;
    let direction: Direction;
    if (pace === 'hand') {
      // Glide to where the slider stands.
      const k = 1 - Math.exp(-7 * step);
      level.current = Math.abs(hand - before) < 0.002 ? hand : before + (hand - before) * k;
      direction = directionOf(level.current - before);
      // A slider moves in small jerks: wait a moment before saying that it holds still.
      if (direction === 'still') { still.current += step; if (still.current < 0.35 && said.current) direction = said.current.split('/')[0] as Direction; else direction = 'still'; } else still.current = 0;
    } else {
      if (playing) clock.current += step;
      // The first moments after a change glide from the old place to the new rhythm.
      const goal = levelAt(pace, clock.current);
      level.current = playing ? before + (goal - before) * Math.min(1, step * 8) : before;
      if (!playing && shown.current < 0) level.current = goal;
      direction = playing ? directionAt(pace, clock.current) : 'still';
    }
    const now = level.current;
    if (Math.abs(now - shown.current) > 0.0005) {
      for (const item of model.items) {
        const shift = SHIFT[item.name];
        if (!shift) continue;
        const p = item.geometry.getAttribute('position') as THREE.BufferAttribute, a = p.array as Float32Array, r = item.rest;
        for (let i = 0; i < r.length; i += 3) {
          const d = shift(r[i]!, r[i + 1]!, r[i + 2]!, now);
          a[i] = r[i]! + d[0]; a[i + 1] = r[i + 1]! + d[1]; a[i + 2] = r[i + 2]! + d[2];
        }
        p.needsUpdate = true;
        if (shown.current < 0) item.geometry.boundingSphere = null;
      }
      shown.current = now;
    }
    // The air lights move only while air moves: down and in, or up and out.
    travelled.current += (now - before) * 0.75;
    const mesh = dots.current;
    if (mesh) {
      mesh.visible = direction !== 'still';
      const at = new THREE.Object3D();
      model.curves.forEach((curve, c) => {
        for (let i = 0; i < PER_PATH; i++) {
          const u = (((i / PER_PATH + travelled.current + c * 0.013) % 1) + 1) % 1;
          curve.getPointAt(u, at.position);
          const d = airwayShift(at.position.x, at.position.y, at.position.z, now);
          at.position.x += d[0]; at.position.y += d[1]; at.position.z += d[2];
          at.updateMatrix(); mesh.setMatrixAt(c * PER_PATH + i, at.matrix);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
      dotShape.material.color.set(direction === 'out' ? '#6b4fb8' : '#0a8fd6');
    }
    const key = `${direction}/${now.toFixed(2)}`;
    if (key !== said.current) { said.current = key; onBreath({ level: now, direction }); }
    const d = diaphragmShift(...DOME, now);
    const v = new THREE.Vector3(DOME[0] + d[0], DOME[1] + d[1], DOME[2] + d[2]).project(state.camera);
    const found = { x: Math.round(((v.x + 1) / 2) * state.size.width), y: Math.round(((1 - v.y) / 2) * state.size.height) };
    const spot = JSON.stringify(found);
    if (spot !== last.current) { last.current = spot; onSpot(found); }
    const canvas = state.gl.domElement;
    canvas.dataset.level = now.toFixed(3);
    canvas.dataset.direction = direction;
    canvas.dataset.view = view;
    if (pace === 'hand' ? level.current !== hand || direction !== 'still' : playing) state.invalidate();
  });

  return (
    <group>
      {model.items.map((item) => (
        <mesh key={item.name} name={item.name} geometry={item.geometry} material={item.material} frustumCulled={false}
          renderOrder={item.name === 'skin' ? 7 : (SOLID[item.name]?.[1] ?? 0)} />
      ))}
      {model.items.filter((i) => i.name.endsWith('-lung')).map((i) => <mesh key={`depth-${i.name}`} geometry={i.geometry} material={model.depth} renderOrder={1} frustumCulled={false} />)}
      {model.items.filter((i) => i.name === 'diaphragm').map((i) => <RestShape key="rest" item={i} material={model.ghost} />)}
      <instancedMesh ref={dots} args={[dotShape.geometry, dotShape.material, model.curves.length * PER_PATH]} frustumCulled={false} renderOrder={8} />
    </group>
  );
}

function RestShape({ item, material }: { item: { geometry: THREE.BufferGeometry; rest: Float32Array }; material: THREE.Material }) {
  const geometry = useMemo(() => { const g = item.geometry.clone(); g.setAttribute('position', new THREE.BufferAttribute(item.rest.slice(), 3)); return g; }, [item]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} renderOrder={6} />;
}

export function ChestStage(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const level = useRef(0.2);
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through chest with ribs, diaphragm, heart and lungs. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 1.3, 1.2], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Chest {...props} onSpot={setSpot} level={level} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.35} maxDistance={4} />
      </Canvas>
      {props.xray && spot && (
        <Lens area={area} name="Chest X-ray" note="Real, another person" spot={spot} photo={{ image: '/img/xray.webp', size: [1929, 2207], at: [965, 1230] }}
          scale={lensSize(area.w, area.h) / 1950} ring={14} avoid={['bl', 'br']} onClose={props.onCloseXray} />
      )}
    </div>
  );
}
