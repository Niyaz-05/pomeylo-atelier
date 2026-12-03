/**
 * The ear in place: a see-through head and skull (head.glb) with a window over the ear parts of ear.glb.
 * Parts can be numbered and tapped; for the Sound page, bright rings travel along the path and bones shake.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Badge } from '../../src/engine/three/Badge';
import { Lighting } from '../../src/engine/three/Lighting';
import { applyQuality, hasTissueData, makeTissueMaterial, quality, type TissueMaterial } from '../../src/engine/three/tissue';
import type { ModelPart } from '../../src/engine/types';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import { MODELS } from './content';

const EAR = '/models/ear.glb', HEAD = '/models/head.glb';
const ALL = [...MODELS.ear!.parts, ...MODELS.inner!.parts.filter((p) => !MODELS.ear!.parts.includes(p))];
/** Scene units are centimetres. */
const S = 100;
const FROM = new THREE.Vector3(0.4, 0.18, 0.9).normalize();
const SHAKING = ['eardrum', 'bones'];

export type Frame = 'head' | 'close';
export interface Wave { upTo: number; loud: boolean; high: boolean; shake: boolean; playing: boolean }
interface Props { frame: Frame; parts: string[]; numbered: string[]; chosen: string | null; onChoose?: (id: string) => void; wave?: Wave }
interface Spot { x: number; y: number }

/** Glass: nearly clear face on, visible where the surface turns away. */
const glass = (colour: string, base: number, edge: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color(colour) }, uBase: { value: base }, uEdge: { value: edge } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; uniform float uBase; uniform float uEdge; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uColour, uBase + uEdge * f); \n#include <colorspace_fragment>\n }',
});

function Scene({ frame, parts, numbered, chosen, onChoose, wave, onSpot }: Props & { onSpot: (s: Spot | null) => void }) {
  const ear = useLoader(GLTFLoader, EAR), head = useLoader(GLTFLoader, HEAD);
  const { camera, size, gl, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  const scene = useMemo(() => {
    ear.scene.updateMatrixWorld(true);
    head.scene.updateMatrixWorld(true);
    const meshes: { mesh: THREE.Mesh; part: ModelPart }[] = [], around: { mesh: THREE.Mesh; name: string }[] = [];
    ear.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      for (let named: THREE.Object3D | null = o; named; named = named.parent) {
        const name = named.name, part = ALL.find((p) => p.nodes.includes(name));
        if (part) { meshes.push({ mesh: o, part }); break; }
      }
    });
    head.scene.traverse((o) => { if (o instanceof THREE.Mesh) around.push({ mesh: o, name: o.name }); });
    const middle = (id: string) => meshes.filter((m) => m.part.id === id).reduce((b, m) => b.expandByObject(m.mesh), new THREE.Box3()).getCenter(new THREE.Vector3()).multiplyScalar(S);
    const drum = middle('eardrum');
    // The way the sound goes: in from outside, down the canal, over the bones, into the cochlea, out along the nerve.
    const way = [drum.clone().add(new THREE.Vector3(6.2, 0, 0.9)), drum.clone().add(new THREE.Vector3(3.2, 0, 0.3)), middle('canal'), drum, middle('bones'), middle('cochlea'), middle('nerve')];
    return { meshes, around, way };
  }, [ear, head]);

  const materials = useMemo(() => scene.meshes.map(({ mesh, part }) => {
    const m = makeTissueMaterial(part.look, hasTissueData(mesh));
    m.userData.base = m.color.clone();
    return m;
  }), [scene]);
  const surround = useMemo(() => ({
    skin: glass('#e9b9a4', 0.07, 0.6),
    skull: glass('#e8dcc0', 0.012, 0.15),
    temporal: new THREE.MeshStandardMaterial({ color: '#cdbb94', roughness: 0.75, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
  }) as Record<string, THREE.Material>, []);
  useEffect(() => () => { materials.forEach((m) => m.dispose()); Object.values(surround).forEach((m) => m.dispose()); }, [materials, surround]);
  useEffect(() => quality.subscribe((level) => { materials.forEach((m) => applyQuality(m as TissueMaterial, level)); invalidate(); }), [materials, invalidate]);

  useEffect(() => {
    scene.meshes.forEach(({ part }, i) => {
      const m = materials[i]!, on = part.id === chosen, see = part.id === 'canal';
      m.color.copy(m.userData.base as THREE.Color).multiplyScalar(chosen && !on ? 0.65 : 1);
      m.emissive.set(on ? '#ffb020' : '#000000');
      m.emissiveIntensity = on ? 0.35 : 0;
      if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; }
      m.opacity = see ? (on ? 0.45 : 0.2) : 1;
      m.depthWrite = !see;
    });
    invalidate();
  }, [scene, materials, chosen, invalidate]);

  /* Where each number sits: a real point of its part, near the part's middle. */
  const anchors = useMemo(() => Object.fromEntries(parts.map((id) => {
    const points: THREE.Vector3[] = [];
    for (const { mesh, part } of scene.meshes) {
      if (part.id !== id) continue;
      const p = mesh.geometry.getAttribute('position');
      for (let i = 0; i < p.count; i += 7) points.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).multiplyScalar(S));
    }
    const mid = points.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(points.length);
    // The nerve is numbered towards its free end, the canal towards its mouth, so that numbers keep apart.
    if (id === 'nerve') mid.x -= 0.5;
    if (id === 'canal') mid.x += 0.6;
    return [id, points.reduce((best, v) => (v.distanceTo(mid) < best.distanceTo(mid) ? v : best))];
  })), [scene, parts]);

  const goal = useRef({ position: new THREE.Vector3(), target: new THREE.Vector3(), moving: false, first: true });
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera, half = (c.fov * Math.PI) / 360, aspect = size.width / size.height;
    // Width and height, in cm, that must be in the picture.
    const [w, h, x, y] = frame === 'head' ? [13, 12.5, 0, 0.8] : [4.2, 3.4, -0.35, 0.15];
    const away = Math.max(h / 2, w / 2 / aspect) / Math.tan(half);
    const g = goal.current;
    g.target.set(x, y, 0);
    g.position.copy(FROM).multiplyScalar(away).add(g.target);
    g.moving = true;
    invalidate();
  }, [camera, frame, size.width, size.height, invalidate]);

  const rings = useRef<THREE.Group>(null), shaking = useRef<THREE.Group>(null), clock = useRef(0), last = useRef('');
  const curve = useMemo(() => new THREE.CatmullRomCurve3(scene.way, false, 'centripetal'), [scene]);
  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05), g = goal.current;
    if (g.moving && controls) {
      const k = g.first ? 1 : 1 - Math.exp(-step * 5);
      g.first = false;
      camera.position.lerp(g.position, k);
      controls.target.lerp(g.target, k);
      controls.update();
      g.moving = camera.position.distanceTo(g.position) > 0.02;
      invalidate();
    }
    if (wave?.playing) clock.current += step;
    const t = clock.current;
    if (shaking.current) shaking.current.position.x = wave?.shake ? Math.sin(t * (wave.high ? 28 : 14)) * (wave.loud ? 0.06 : 0.025) : 0;
    if (rings.current && wave) {
      // How far along the way the rings run: to the end of the station reached.
      const reach = wave.upTo < 0 ? 0 : [1, 2, 3, 4, 5, 6][wave.upTo]! / 6;
      const n = wave.high ? 9 : 5;
      rings.current.children.forEach((child, i) => {
        const ring = child as THREE.Mesh;
        ring.visible = i < n && reach > 0;
        if (!ring.visible) return;
        const u = ((t * 0.25 + i / n) % 1) * reach;
        curve.getPoint(u, ring.position);
        ring.lookAt(curve.getPoint(Math.min(1, u + 0.02), new THREE.Vector3()));
        // In the nerve it is no longer sound: signals are drawn as small yellow beads.
        const signal = u > 5 / 6;
        const across = signal ? 0.16 : u < 0.2 ? 1.5 - u * 3 : u < 0.5 ? 0.5 : 0.36;
        ring.scale.setScalar(across);
        const m = ring.material as THREE.MeshBasicMaterial;
        m.color.set(signal ? '#ffe14d' : '#5fe6ff');
        m.opacity = wave.loud ? 1 : 0.7;
      });
    }
    const at = Object.fromEntries(parts.map((id) => {
      const v = anchors[id]!.clone().project(state.camera);
      return [id, [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)]];
    }));
    const found = chosen && at[chosen] ? { x: at[chosen]![0]!, y: at[chosen]![1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
    gl.domElement.dataset.spots = JSON.stringify(at);
    if (wave) gl.domElement.dataset.station = wave.upTo < 0 ? 'none' : ['pinna', 'canal', 'eardrum', 'bones', 'cochlea', 'nerve'][wave.upTo]!;
  });

  const draw = ({ mesh, part }: { mesh: THREE.Mesh; part: ModelPart }, i: number) => (parts.includes(part.id) || part.id !== 'balance' || frame === 'close') && (
    <mesh key={mesh.uuid} geometry={mesh.geometry} material={materials[i]} matrix={mesh.matrixWorld} matrixAutoUpdate={false} renderOrder={part.id === 'canal' ? 3 : 0}
      onClick={onChoose && parts.includes(part.id) ? (e) => { e.stopPropagation(); onChoose(part.id); } : undefined} />
  );
  return (
    <>
      <group scale={S}>
        {scene.around.map(({ mesh, name }) => <mesh key={mesh.uuid} geometry={mesh.geometry} material={surround[name]} matrix={mesh.matrixWorld} matrixAutoUpdate={false} renderOrder={name === 'temporal' ? 1 : 2} raycast={() => null} />)}
        {scene.meshes.map((m, i) => !SHAKING.includes(m.part.id) && draw(m, i))}
      </group>
      <group ref={shaking}><group scale={S}>{scene.meshes.map((m, i) => SHAKING.includes(m.part.id) && draw(m, i))}</group></group>
      {wave && (
        <group ref={rings}>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} renderOrder={6} raycast={() => null}><torusGeometry args={[1, 0.13, 10, 48]} /><meshBasicMaterial transparent depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
          ))}
        </group>
      )}
      {parts.map((id, i) => (numbered.includes(id) || chosen === id) && !wave && (
        <Badge key={id} at={anchors[id]!.toArray()} n={i + 1} on={chosen === id} onClick={() => onChoose?.(id)} />
      ))}
    </>
  );
}

export function EarStage(props: Props & { onClose?: () => void }) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Spot | null>(null);
  const part = ALL.find((p) => p.id === props.chosen);
  const real = props.wave ? undefined : part?.real;
  return (
    <div ref={box} className="stage3d" role="img" aria-label="A 3D model of the ear inside a see-through head. Drag to turn it.">
      <Canvas frameloop={props.wave ? 'always' : 'demand'} dpr={[1, 2]} camera={{ position: [0, 0, 20], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}><Scene {...props} onSpot={setSpot} /></Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={3} maxDistance={60} />
      </Canvas>
      {part && real && spot && (
        <Lens area={area} name={part.name} note={`Real photo: ${real.from}`} spot={spot} photo={real} scale={lensSize(area.w, area.h) / real.span}
          ring={22} onClose={() => props.onClose?.()} />
      )}
    </div>
  );
}
