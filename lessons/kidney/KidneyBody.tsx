/**
 * A see-through human body with its kidneys, ureters, bladder, large blood vessels and lower backbone
 * (public/models/body.glb, built by make-models.mjs). Parts can be tapped; the kidneys and vessels also
 * show a real photograph in a circle.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Badge } from '../../src/engine/three/Badge';
import { Lighting } from '../../src/engine/three/Lighting';
import { noise } from '../../src/engine/three/organic';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import { BODY, type BodyView } from './content';

/** Where each part's number sits: a height on one node, and which side of the body (1 = its left). */
const ANCHORS: Record<string, { node: string; y: number; side?: 1 | -1 }> = {
  kidneys: { node: 'kidney-left', y: 1.12 },
  ureters: { node: 'ureters', y: 0.975, side: 1 },
  bladder: { node: 'bladder', y: 0.89 },
  urethra: { node: 'urethra', y: 0.848 },
  vessels: { node: 'arteries', y: 1.2 },
  backbone: { node: 'spine', y: 1.03 },
};

const kidney: TissueLook = { color: '#8f342c', roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.2, sheen: 0.3, sheenColor: '#ffc4b6', rim: 0.45, rimColor: '#ff7058', ao: 0.7, mottle: 0.35, mottleTint: '#6c2a24' };
const LOOKS: Record<string, TissueLook> = {
  'kidney-left': kidney,
  'kidney-right': kidney,
  ureters: { color: '#e2a97c', roughness: 0.42, clearcoat: 0.6, rim: 0.35, rimColor: '#ffd2a4', mottle: 0.2 },
  bladder: { color: '#d68b78', roughness: 0.38, clearcoat: 0.7, rim: 0.5, rimColor: '#ffc9b4', mottle: 0.35, mottleTint: '#b2665c' },
  urethra: { color: '#d99a7e', roughness: 0.42, clearcoat: 0.6, rim: 0.35, mottle: 0.2 },
  arteries: { color: '#b9302a', roughness: 0.34, clearcoat: 0.75, rim: 0.3, rimColor: '#ff6a55', mottle: 0.1 },
  veins: { color: '#3f4f98', roughness: 0.36, clearcoat: 0.7, rim: 0.3, rimColor: '#93a2e8', mottle: 0.1 },
  spine: { color: '#dccbaa', roughness: 0.62, clearcoat: 0.15, rim: 0.2, rimColor: '#fff1d0', mottle: 0.35, mottleTint: '#b8a27e' },
  'hips-ribs': { color: '#dccbaa', roughness: 0.62, clearcoat: 0.15, rim: 0.2, rimColor: '#fff1d0', mottle: 0.35, mottleTint: '#b8a27e' },
};

/** Glass skin: clear where seen face on, visible at the edges of the figure. */
const skinMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, 0.05 + 0.6 * pow(edge, 2.2));\n#include <colorspace_fragment>\n}',
});

/** The gentle unevenness of colour that living tissue has, written where the tissue material reads it. */
function mottle(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position'), data = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) data.set([1, Math.min(1, Math.max(0, 0.55 + noise(p.getX(i) * 160, p.getY(i) * 160, p.getZ(i) * 160) * 0.7)), 0, 1], i * 4);
  g.setAttribute('_tissue', new THREE.BufferAttribute(data, 4));
}

interface Props { view: BodyView; chosen: string | null; onChoose: (id: string | null) => void }
interface Found { x: number; y: number }

function Body({ view, chosen, onChoose, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, '/models/body.glb');
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  const model = useMemo(() => {
    const shapes: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) shapes[o.name] = o.geometry; });
    const materials: Record<string, THREE.Material> = { skin: skinMaterial() };
    for (const [name, look] of Object.entries(LOOKS)) {
      mottle(shapes[name]!);
      materials[name] = makeTissueMaterial(look, true);
    }
    const anchors: Record<string, THREE.Vector3> = {};
    for (const [id, a] of Object.entries(ANCHORS)) {
      const p = shapes[a.node]!.getAttribute('position'), sum = new THREE.Vector3(), v = new THREE.Vector3();
      let n = 0, near = Infinity;
      const fits = (i: number) => !a.side || p.getX(i) * a.side > 0;
      for (let i = 0; i < p.count; i++) if (fits(i)) near = Math.min(near, Math.abs(p.getY(i) - a.y));
      for (let i = 0; i < p.count; i++) if (fits(i) && Math.abs(p.getY(i) - a.y) < near + 0.012) { sum.add(v.fromBufferAttribute(p, i)); n++; }
      anchors[id] = sum.divideScalar(n);
    }
    return { shapes, materials, anchors };
  }, [gltf]);
  useEffect(() => () => Object.values(model.materials).forEach((m) => m.dispose()), [model]);

  // The chosen part is lit and the others step back; bones are see-through so that nothing is hidden.
  useEffect(() => {
    const on = BODY.find((p) => p.id === chosen);
    for (const name of Object.keys(LOOKS)) {
      const m = model.materials[name] as THREE.MeshPhysicalMaterial;
      const lit = !!on?.nodes.includes(name);
      const bone = name === 'spine' || name === 'hips-ribs';
      const rest = name === 'spine' ? (view === 'back' ? 0.5 : 0.34) : name === 'hips-ribs' ? (view === 'back' ? 0.2 : 0.16) : view === 'whole' && (name === 'arteries' || name === 'veins') ? 0.75 : 1;
      const opacity = lit ? (bone ? 0.85 : 1) : on ? rest * (bone ? 0.6 : 0.3) : rest;
      if (m.transparent !== opacity < 1) { m.transparent = opacity < 1; m.needsUpdate = true; }
      m.opacity = opacity;
      m.depthWrite = opacity > 0.45;
      m.emissive.set(lit ? '#ffa412' : '#000000');
      m.emissiveIntensity = lit ? (bone ? 0.22 : 0.3) : 0;
    }
    invalidate();
  }, [model, view, chosen, invalidate]);

  // Where the camera wants to be: the whole figure, or close on the urinary system from front or back.
  const goal = useMemo(() => {
    const whole = view === 'whole';
    const target = new THREE.Vector3(0, whole ? 0.87 : 1.02, 0);
    const [tall, wide] = whole ? [1.82, 0.76] : [0.42, 0.28];
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(tall / 2 / tan, wide / 2 / (tan * (size.width / size.height))) * 1.05;
    const from = view === 'back' ? new THREE.Vector3(-0.12, 0.04, -1) : new THREE.Vector3(0.08, 0.03, 1);
    return { target, position: target.clone().add(from.normalize().multiplyScalar(distance)) };
  }, [view, camera, size.width, size.height]);
  const moving = useRef(true);
  const first = useRef(true);
  const arrived = useRef('');
  useEffect(() => { moving.current = true; arrived.current = ''; invalidate(); }, [goal, controls, invalidate]);

  const last = useRef('');
  useFrame((state, dt) => {
    if (moving.current && controls) {
      // Going round from front to back follows a circle, so the camera never passes through the body.
      const k = first.current ? 1 : 1 - Math.exp(-5 * Math.min(dt, 0.05));
      const now = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to = new THREE.Spherical().setFromVector3(goal.position.clone().sub(goal.target));
      const turn = Math.atan2(Math.sin(to.theta - now.theta), Math.cos(to.theta - now.theta));
      now.set(now.radius + (to.radius - now.radius) * k, now.phi + (to.phi - now.phi) * k, now.theta + turn * k);
      controls.target.lerp(goal.target, k);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(now));
      controls.update();
      first.current = false;
      moving.current = camera.position.distanceTo(goal.position) > 0.002;
      if (!moving.current) arrived.current = view;
      state.invalidate();
    }
    const v = new THREE.Vector3();
    const spots = BODY.map((p) => {
      v.copy(model.anchors[p.id]!).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    });
    gl.domElement.dataset.spots = JSON.stringify(spots);
    gl.domElement.dataset.view = arrived.current;
    const at = spots[BODY.findIndex((p) => p.id === chosen)];
    const found = at ? { x: at[0]!, y: at[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  return (
    <group>
      {Object.keys(LOOKS).map((name) => {
        const part = BODY.find((p) => p.nodes.includes(name));
        return (
          <mesh key={name} geometry={model.shapes[name]} material={model.materials[name]}
            renderOrder={name === 'hips-ribs' ? 3 : name === 'spine' ? 2 : 0}
            raycast={part ? THREE.Mesh.prototype.raycast : () => null}
            onClick={part ? (e) => { e.stopPropagation(); onChoose(part.id); } : undefined} />
        );
      })}
      <mesh geometry={model.shapes.skin} material={model.materials.skin} renderOrder={6} raycast={() => null} />
      {BODY.map((p, i) => (view !== 'whole' || chosen === p.id) && (
        <Badge key={p.id} at={model.anchors[p.id]!.toArray()} n={i + 1} on={chosen === p.id} onClick={() => onChoose(p.id)} />
      ))}
    </group>
  );
}

export function KidneyBody(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const [tab, setTab] = useState(0);
  const part = BODY.find((p) => p.id === props.chosen);
  const photos = part?.photos;
  const photo = photos?.[Math.min(tab, photos.length - 1)];
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through human body with its kidneys and bladder. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0.9, 4], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Body {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.4} maxDistance={8} />
      </Canvas>
      {part && photo && spot && (
        <>
          <Lens area={area} name={part.name} note={`Real photo: ${photo.from}`} spot={spot} photo={photo} scale={lensSize(area.w, area.h) / photo.span}
            ring={22} avoid={photos!.length > 1 ? ['bl'] : []} onClose={() => props.onChoose(null)} />
          {photos!.length > 1 && (
            <div className="row" role="group" aria-label="Which real photo" style={{ position: 'absolute', left: 8, bottom: 8, zIndex: 3, flexWrap: 'nowrap' }}>
              {photos!.map((p, i) => <button key={p.tab} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}>{p.tab}</button>)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
