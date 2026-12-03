/**
 * A see-through human body with the real food path (public/models/body.glb). A mouthful travels along
 * the middle of the organs (route.json). The organ holding it turns clear, the others step back, the
 * lower jaw chews, the food pipe squeezes behind the food and juices run in where they really do.
 * The mouthful, the dots and the squeeze are drawn larger than life.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lighting } from '../../src/engine/three/Lighting';
import { organic } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import type { StationId } from './digestion';
import path from './route.json';

export type View = StationId | 'whole';
type P3 = [number, number, number];

const MODEL = '/models/body.glb';
const wet: Omit<TissueLook, 'color'> = { roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: '#ffd9cf', rim: 0.28, mottle: 0 };
const LOOKS: Record<string, TissueLook> = {
  spine: { color: '#d9c7a8', roughness: 0.65, clearcoat: 0.1 },
  ribs: { color: '#d9c7a8', roughness: 0.65, clearcoat: 0.1 },
  jaw: { color: '#d8c6a6', roughness: 0.6, clearcoat: 0.15 },
  'teeth-upper': { color: '#e9e1cc', roughness: 0.28, clearcoat: 0.8, rim: 0.1 },
  'teeth-lower': { color: '#e9e1cc', roughness: 0.28, clearcoat: 0.8, rim: 0.1 },
  'gums-upper': { color: '#b8625e', ...wet },
  'gums-lower': { color: '#b8625e', ...wet },
  tongue: { color: '#a9484a', ...wet, roughness: 0.55 },
  'salivary-glands': { color: '#d8a56a', ...wet },
  throat: { color: '#9a4a43', ...wet },
  oesophagus: { color: '#c0645a', ...wet },
  stomach: { color: '#c8736a', ...wet },
  liver: { color: '#6e2a22', ...wet, roughness: 0.38 },
  gallbladder: { color: '#4f6b32', ...wet, roughness: 0.3 },
  'bile-ducts': { color: '#6d8a3a', ...wet },
  pancreas: { color: '#d6a05c', ...wet, roughness: 0.55 },
  duodenum: { color: '#c86f5c', ...wet },
  'small-intestine': { color: '#cf7f72', ...wet },
  'large-intestine': { color: '#b9806a', ...wet },
  rectum: { color: '#a96558', ...wet },
};
const LOWER = ['jaw', 'teeth-lower', 'gums-lower'];

/** How solid each part is at each view; parts not named take `*`. */
const SHOW: Record<View, Record<string, number>> = {
  whole: { '*': 1, spine: 0.22, ribs: 0.07, jaw: 0.2, throat: 0.35 },
  mouth: { '*': 0.05, 'teeth-upper': 1, 'teeth-lower': 1, 'gums-upper': 0.36, 'gums-lower': 0.36, tongue: 0.55, 'salivary-glands': 1, jaw: 0.13, spine: 0.1, throat: 0, oesophagus: 0.2, ribs: 0 },
  foodpipe: { '*': 0.1, oesophagus: 0.5, stomach: 0.4, liver: 0.16, spine: 0.14, ribs: 0.05, jaw: 0.1, 'teeth-upper': 0.4, 'teeth-lower': 0.4, tongue: 0.25, throat: 0.22 },
  stomach: { '*': 0.07, stomach: 0.42, oesophagus: 0.75, duodenum: 0.5, liver: 0.12, pancreas: 0.3, spine: 0.14, ribs: 0.04 },
  small: { '*': 0.05, duodenum: 0.45, pancreas: 0.85, liver: 0.24, gallbladder: 1, 'bile-ducts': 1, stomach: 0.12, spine: 0.12, ribs: 0.03 },
  villi: { '*': 0.07, 'small-intestine': 0.42, duodenum: 0.5, 'large-intestine': 0.28, spine: 0.14 },
  large: { '*': 0.07, 'large-intestine': 0.45, rectum: 0.6, 'small-intestine': 0.14, spine: 0.14 },
  rectum: { '*': 0.05, rectum: 0.5, 'large-intestine': 0.3, spine: 0.3 },
};

/** Where the camera looks for each view: the middle, the height and width to fit, and the direction. */
const CAMERA: Record<View, { at: P3; fit: [number, number]; from: P3 }> = {
  whole: { at: [0, 1.23, 0], fit: [1.02, 0.52], from: [0.08, 0.03, 1] },
  mouth: { at: [0, 1.525, 0.025], fit: [0.15, 0.15], from: [0.75, 0.12, 0.65] },
  foodpipe: { at: [0, 1.345, 0], fit: [0.39, 0.26], from: [0.42, 0.04, 1] },
  stomach: { at: [0.025, 1.175, 0.025], fit: [0.2, 0.24], from: [0.12, 0.06, 1] },
  small: { at: [-0.012, 1.145, 0.025], fit: [0.2, 0.24], from: [-0.1, 0.05, 1] },
  villi: { at: [0.005, 0.99, 0.03], fit: [0.27, 0.27], from: [0.12, 0.08, 1] },
  large: { at: [0, 1.01, 0.02], fit: [0.33, 0.31], from: [0.05, 0.1, 1] },
  rectum: { at: [0, 0.93, -0.02], fit: [0.25, 0.25], from: [1, 0.08, 0.3] },
};

const ROUTE = path.route.map((p) => new THREE.Vector3(...(p as P3)));
const STOPS = path.stops as Record<StationId, number>;
/** Distance along the route to each of its points, in metres. */
const FAR = ROUTE.reduce<number[]>((far, p, i) => [...far, i ? far[i - 1]! + p.distanceTo(ROUTE[i - 1]!) : 0], []);
const farOf = (id: StationId) => FAR[STOPS[id]]!;
function pointAt(points: THREE.Vector3[], far: number[], d: number, out: THREE.Vector3) {
  let i = 1;
  while (i < points.length - 1 && far[i]! < d) i++;
  const t = THREE.MathUtils.clamp((d - far[i - 1]!) / (far[i]! - far[i - 1]! || 1), 0, 1);
  return out.copy(points[i - 1]!).lerp(points[i]!, t);
}
/** The food pipe's stretch of the route, which the mouthful goes down again and again at that stop. */
const PIPE: [number, number] = [FAR[5]!, farOf('stomach') - 0.03];

/** The mouthful at each stop: its size (m) and colour. */
const MORSEL: Record<StationId, [number, string]> = {
  mouth: [0.0085, '#e0a640'], foodpipe: [0.0095, '#d99c3c'], stomach: [0.015, '#e0b34e'], small: [0.0075, '#dcc05a'],
  villi: [0.0065, '#c9a948'], large: [0.0085, '#8a6a30'], rectum: [0.0115, '#5e4220'],
};

/** Streams of small dots: where they start, where they go, their colour and size. */
function streams(view: View, food: THREE.Vector3): { from: THREE.Vector3[]; colour: string; size: number } {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const around = (r: number, n: number) => Array.from({ length: n }, (_, i) => {
    const a = i * 2.4, h = 1 - (2 * (i + 0.5)) / n, w = Math.sqrt(1 - h * h);
    return food.clone().add(v(Math.cos(a) * w * r, h * r, Math.sin(a) * w * r));
  });
  if (view === 'mouth') return { from: [v(0.014, 1.5255, 0.052), v(0.022, 1.528, 0.03), v(-0.014, 1.5255, 0.052), v(-0.024, 1.528, 0.03)], colour: '#9fd8ff', size: 0.0013 };
  if (view === 'stomach') return { from: around(0.03, 14), colour: '#ffe45c', size: 0.0019 };
  if (view === 'villi') return { from: around(0.035, 16), colour: '#fff08a', size: 0.0018 };
  if (view === 'large') return { from: around(0.035, 12), colour: '#55b8ff', size: 0.002 };
  return { from: [], colour: '#ffffff', size: 0 };
}

const skinMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') }, uStrength: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; uniform float uStrength; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, uStrength * (0.05 + 0.6 * pow(edge, 2.2)));\n#include <colorspace_fragment>\n}',
});

interface Props { view: View; playing: boolean; circle: boolean; onCloseCircle: () => void }
interface Found { x: number; y: number }
const DOTS = 48;

function Body({ view, playing, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, MODEL);
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const food = useRef<THREE.Mesh>(null);
  const dots = useRef<THREE.InstancedMesh>(null);
  const lower = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const far = useRef(farOf(view === 'whole' ? 'mouth' : view));
  const pipeStart = useRef(0);

  const model = useMemo(() => {
    const shapes: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) shapes[o.name] = o.geometry; });
    const materials: Record<string, THREE.Material> = { skin: skinMaterial() };
    for (const [name, look] of Object.entries(LOOKS)) {
      const m = makeTissueMaterial(look, false);
      m.side = THREE.FrontSide;
      m.transparent = true;
      materials[name] = m;
    }
    // For the squeeze: each point of the food pipe, the nearest point of the route and how far along it that is.
    const pipe = shapes.oesophagus!.clone();
    const p = pipe.getAttribute('position');
    // The file packs positions and normals together, so each point is read one at a time.
    const base = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) base.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
    const near = new Float32Array(p.count * 4), v = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      let best = Infinity;
      for (let d = FAR[5]!; d <= farOf('stomach'); d += 0.003) {
        const gap = pointAt(ROUTE, FAR, d, q).distanceToSquared(v);
        if (gap < best) { best = gap; near.set([q.x, q.y, q.z, d], i * 4); }
      }
    }
    const morsel = organic(new THREE.IcosahedronGeometry(1, 5), { amount: 0.22, scale: 1.7, grain: 4, shade: 0.5, seed: 3 });
    const morselLook = makeTissueMaterial({ color: '#e0a640', roughness: 0.4, clearcoat: 0.6, rim: 0.35, rimColor: '#ffd27a', mottle: 0.55, mottleTint: '#9a6a28' }, true);
    const juicePath = (list: number[][]) => {
      const points = list.map((a) => new THREE.Vector3(...(a as P3)));
      return { points, far: points.reduce<number[]>((f, a, i) => [...f, i ? f[i - 1]! + a.distanceTo(points[i - 1]!) : 0], []) };
    };
    return { shapes, materials, pipe, base, near, morsel, morselLook, bile: juicePath(path.bile), juice: juicePath(path.juice) };
  }, [gltf]);
  useEffect(() => () => { Object.values(model.materials).forEach((m) => m.dispose()); model.morsel.dispose(); model.morselLook.dispose(); model.pipe.dispose(); }, [model]);

  // How solid everything is at this stop.
  useEffect(() => {
    const show = SHOW[view];
    for (const name of Object.keys(LOOKS)) {
      const m = model.materials[name] as THREE.MeshPhysicalMaterial;
      m.opacity = show[name] ?? show['*']!;
      m.depthWrite = m.opacity > 0.38;
      m.visible = m.opacity > 0;
    }
    (model.materials.skin as THREE.ShaderMaterial).uniforms.uStrength!.value = view === 'whole' ? 1 : view === 'mouth' ? 0.55 : 0.4;
    if (view === 'foodpipe') pipeStart.current = clock.current;
    // A new mouthful starts at the mouth; it never travels backwards up the whole path to get there.
    if (view === 'whole' || view === 'mouth') far.current = farOf('mouth');
    invalidate();
  }, [model, view, invalidate]);

  const goal = useMemo(() => {
    const shot = CAMERA[view];
    const target = new THREE.Vector3(...shot.at);
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(shot.fit[0] / 2 / tan, shot.fit[1] / 2 / (tan * (size.width / size.height))) * 1.05;
    return { target, position: target.clone().add(new THREE.Vector3(...shot.from).normalize().multiplyScalar(distance)) };
  }, [view, camera, size.width, size.height]);
  const moving = useRef(true);
  const first = useRef(true);
  useEffect(() => { moving.current = true; invalidate(); }, [goal, controls, invalidate]);

  const last = useRef('');
  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    if (playing) clock.current += step;
    const t = clock.current;
    if (moving.current && controls) {
      const k = first.current ? 1 : 1 - Math.exp(-4 * step);
      camera.position.lerp(goal.position, k);
      controls.target.lerp(goal.target, k);
      controls.update();
      first.current = false;
      moving.current = camera.position.distanceTo(goal.position) > 0.0008;
      state.invalidate();
    }
    // The mouthful moves along the route to this stop, at a speed that makes any hop take about two seconds.
    let want = farOf(view === 'whole' ? 'mouth' : view);
    const gap = () => want - far.current;
    const inPipe = view === 'foodpipe' && far.current >= PIPE[0] - 0.001 && far.current <= PIPE[1] + 0.001;
    if (view === 'foodpipe' && (inPipe || Math.abs(gap()) < 0.002) && playing && t - pipeStart.current > 1.2) {
      far.current += step * 0.065;
      if (far.current > PIPE[1]) far.current = PIPE[0];
      want = far.current;
    } else if (Math.abs(gap()) > 0.0005) {
      far.current += Math.sign(gap()) * Math.min(Math.abs(gap()), step * Math.max(0.12, Math.abs(gap()) * 2.2));
      state.invalidate();
    }
    const at = pointAt(ROUTE, FAR, far.current, new THREE.Vector3());
    const [r, colour] = MORSEL[view === 'whole' ? 'mouth' : view];
    const morsel = food.current!;
    const arrived = Math.abs(want - far.current) < 0.002;
    const churn = view === 'stomach' && arrived ? Math.sin(t * 2.4) : 0;
    const chew = view === 'mouth' && arrived ? Math.abs(Math.sin(t * 4.2)) : 0;
    morsel.position.copy(at).add(new THREE.Vector3(churn * 0.006, churn * 0.003, 0));
    morsel.scale.set(r * (1 + 0.12 * churn + 0.12 * chew), r * (1 - 0.22 * chew), r * (1 - 0.1 * churn));
    morsel.rotation.set(t * 0.4 * (view === 'stomach' ? 1 : 0), t * 0.5 * (view === 'stomach' ? 1 : 0), churn * 0.2);
    model.morselLook.color.set(colour);
    // In the mouth the teeth would hide it, so it is drawn through them.
    model.morselLook.depthTest = view !== 'mouth';
    model.morselLook.transparent = view === 'mouth';
    model.morselLook.opacity = view === 'mouth' ? 0.92 : 1;
    morsel.renderOrder = view === 'mouth' ? 3 : 0;
    // Chewing: the lower jaw drops and closes.
    if (lower.current) lower.current.position.y = view === 'mouth' ? -0.0045 * chew : 0;
    // Peristalsis: the pipe narrows just behind the food and widens round it.
    const p = model.pipe.getAttribute('position') as THREE.BufferAttribute;
    const on = view === 'foodpipe';
    for (let i = 0; i < p.count; i++) {
      const cx = model.near[i * 4]!, cy = model.near[i * 4 + 1]!, cz = model.near[i * 4 + 2]!, d = model.near[i * 4 + 3]!;
      const wave = on ? 1 + 0.6 * Math.exp(-(((d - far.current) / 0.014) ** 2)) - 0.6 * Math.exp(-(((d - far.current + 0.03) / 0.012) ** 2)) : 1;
      p.setXYZ(i, cx + (model.base[i * 3]! - cx) * wave, cy + (model.base[i * 3 + 1]! - cy) * wave, cz + (model.base[i * 3 + 2]! - cz) * wave);
    }
    p.needsUpdate = true;
    model.pipe.computeVertexNormals();
    // Juices and what is taken in, as streams of small dots.
    const inst = dots.current!;
    const o = new THREE.Object3D(), c = new THREE.Color();
    const spray = streams(view, at);
    for (let i = 0; i < DOTS; i++) {
      let size = 0;
      const phase = (t * 0.45 + i * 0.618) % 1;
      if (view === 'small') {
        const which = i % 2 ? model.juice : model.bile;
        pointAt(which.points, which.far, phase * which.far.at(-1)!, o.position);
        size = 0.0021; c.set(i % 2 ? '#ffffff' : '#7fd82a');
      } else if (spray.from.length && arrived) {
        const end = spray.from[i % spray.from.length]!;
        // Juices run in to the food; digested food and water go out from it.
        if (view === 'villi' || view === 'large') o.position.copy(at).lerp(end, 0.15 + 0.85 * phase);
        else o.position.copy(end).lerp(at, phase * 0.85);
        size = spray.size * Math.sin(Math.PI * phase); c.set(spray.colour);
      }
      o.scale.setScalar(size);
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
      inst.setColorAt(i, c);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    // The close-up circle points at the front teeth in the mouth, and at the food among the villi.
    const spot = view === 'mouth' ? new THREE.Vector3(0.004, 1.533, 0.08) : view === 'villi' && arrived ? at.clone() : null;
    let found: Found | null = null;
    if (spot) { spot.project(state.camera); found = { x: Math.round(((spot.x + 1) / 2) * state.size.width), y: Math.round(((1 - spot.y) / 2) * state.size.height) }; }
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
    gl.domElement.dataset.view = view;
    gl.domElement.dataset.clock = t.toFixed(2);
    gl.domElement.dataset.food = far.current.toFixed(3);
    gl.domElement.dataset.arrived = String(arrived && !moving.current);
  });

  const mesh = (name: string, order: number) => <mesh key={name} geometry={name === 'oesophagus' ? model.pipe : model.shapes[name]} material={model.materials[name]} renderOrder={order} />;
  // Solid things first, then the clear ones from the back forwards, and the glass skin last.
  const order = (name: string) => ((SHOW[view][name] ?? SHOW[view]['*']!) >= 0.99 ? 0 : name === 'spine' || name === 'ribs' ? 1 : 2);
  return (
    <group>
      {Object.keys(LOOKS).filter((n) => !LOWER.includes(n)).map((n) => mesh(n, order(n)))}
      <group ref={lower}>{LOWER.map((n) => mesh(n, order(n)))}</group>
      <mesh ref={food} geometry={model.morsel} material={model.morselLook} visible={view !== 'whole'} />
      <instancedMesh ref={dots} args={[undefined, undefined, DOTS]} renderOrder={4} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial toneMapped={false} transparent depthTest={false} opacity={0.95} />
      </instancedMesh>
      {mesh('skin', 5)}
    </group>
  );
}

/** The photograph shown in a circle at some stops. */
const PHOTOS: Partial<Record<View, { name: string; note: string; image: string; size: [number, number]; at: [number, number]; span: number }>> = {
  mouth: { name: 'Teeth', note: 'Real photo', image: '/img/teeth.webp', size: [1600, 889], at: [790, 400], span: 1250 },
  villi: { name: 'Villi, cut across', note: 'Real photo, microscope', image: '/img/villi.webp', size: [1920, 1436], at: [880, 800], span: 800 },
};

export function Body3D(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const photo = PHOTOS[props.view];
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through human body showing the path of food from the mouth to the anus. Drag to turn it.">
      <Canvas frameloop={props.playing ? 'always' : 'demand'} dpr={[1, 2]} camera={{ position: [0, 1.2, 3], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Body {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.15} maxDistance={5} />
      </Canvas>
      {props.circle && photo && spot && (
        <Lens area={area} name={photo.name} note={photo.note} spot={spot} photo={photo} scale={lensSize(area.w, area.h) / photo.span} ring={18} avoid={['bl']} onClose={props.onCloseCircle} />
      )}
    </div>
  );
}
