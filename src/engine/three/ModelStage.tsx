/**
 * A real 3D organ model from the anatomy labs, shown the Leaf way: numbered parts that can be tapped,
 * one part lit while the others step back, and a real photograph in a circle where there is one.
 * Each mesh node of the file belongs to at most one part of the lesson.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { ModelData, ModelPart, ModelView } from '../types';
import { Lens, lensSize } from '../ui/Lens';
import { useSize } from '../ui/parts';
import { Badge } from './Badge';
import { Lighting } from './Lighting';
import { applyQuality, hasTissueData, makeTissueMaterial, quality, type TissueLook, type TissueMaterial } from './tissue';

/** The model is scaled so that its longest side measures this much. */
const SIZE = 4;
const FRONT: [number, number, number] = [0, 0, 1];
const REST: TissueLook = { color: '#b9a79c', roughness: 0.7, clearcoat: 0, sheen: 0, rim: 0.1 };

export const matches = (pattern: string, name: string) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : name === pattern);

/**
 * Where a part's number goes: a point of the part that can really be seen from the first viewpoint, near the
 * middle of all its visible points, and not on top of a number already placed.
 */
function anchor(meshes: THREE.Mesh[], solid: THREE.Mesh[], from: THREE.Vector3, reach: number, taken: THREE.Vector3[]): THREE.Vector3 {
  const points: THREE.Vector3[] = [];
  const total = meshes.reduce((n, m) => n + m.geometry.getAttribute('position').count, 0);
  const step = Math.max(1, Math.floor(total / 90));
  for (const m of meshes) {
    const p = m.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i += step) points.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
  }
  const ray = new THREE.Raycaster(), back = from.clone().negate(), start = new THREE.Vector3();
  const seen = points.filter((v) => {
    ray.set(start.copy(v).addScaledVector(from, reach), back);
    const hit = ray.intersectObjects(solid, false)[0];
    return !hit || meshes.includes(hit.object as THREE.Mesh) || hit.distance > reach - reach * 0.004;
  });
  const pool = seen.length ? seen : points;
  const middle = pool.reduce((sum, v) => sum.add(v), new THREE.Vector3()).divideScalar(pool.length);
  // Distance as seen on screen: along the viewing direction does not count.
  const apart = (u: THREE.Vector3, v: THREE.Vector3) => { const d = u.clone().sub(v); return d.addScaledVector(from, -d.dot(from)).length(); };
  const room = reach * 0.045;
  const free = pool.filter((v) => taken.every((t) => apart(v, t) > room));
  return (free.length ? free : pool).reduce((best, v) => (apart(v, middle) < apart(best, middle) ? v : best));
}

const matchesAny = (list: string[] | undefined, id: string) => !!list?.includes(id);

interface Props { model: ModelData; view: ModelView; chosen: string | null; onChoose: (id: string | null) => void }
interface Found { x: number; y: number }

function Organ({ model, view, chosen, onChoose, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, model.url);
  const { camera, size, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  // Every mesh of the file, sorted into the lesson's parts.
  const scene = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const meshes: { mesh: THREE.Mesh; part: ModelPart | undefined }[] = [];
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      let named: THREE.Object3D | null = o, part: ModelPart | undefined;
      while (named && !part) { const name = named.name; part = model.parts.find((p) => p.nodes.some((n) => matches(n, name))); named = named.parent; }
      meshes.push({ mesh: o, part });
    });
    const box = new THREE.Box3();
    meshes.filter((m) => m.part || model.rest === 'ghost').forEach((m) => box.expandByObject(m.mesh));
    const middle = box.getCenter(new THREE.Vector3()), extent = box.getSize(new THREE.Vector3());
    const scale = SIZE / Math.max(extent.x, extent.y, extent.z);
    return { meshes, middle, scale, radius: (extent.length() / 2) * scale };
  }, [gltf, model]);

  const materials = useMemo(() => scene.meshes.map(({ mesh, part }) => {
    const material = makeTissueMaterial(part?.look ?? REST, hasTissueData(mesh));
    material.userData.base = material.color.clone();
    return material;
  }), [scene]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  useEffect(() => quality.subscribe((level) => { materials.forEach((m) => applyQuality(m as TissueMaterial, level)); invalidate(); }), [materials, invalidate]);

  // Light the chosen part, step the others back, and make see-through what the view asks for.
  useEffect(() => {
    scene.meshes.forEach(({ part }, i) => {
      const m = materials[i]!;
      const ghost = part ? !!view.ghost?.includes(part.id) && chosen !== part.id : true;
      const on = !!part && part.id === chosen;
      m.color.copy(m.userData.base as THREE.Color).multiplyScalar(chosen && !on ? 0.55 : 1);
      m.emissive.set(on ? '#ffb020' : '#000000');
      m.emissiveIntensity = on ? 0.28 : 0;
      if (m.transparent !== ghost) { m.transparent = ghost; m.needsUpdate = true; }
      m.opacity = ghost ? 0.16 : 1;
      m.depthWrite = !ghost;
    });
    invalidate();
  }, [scene, materials, view, chosen, invalidate]);

  const from = useMemo(() => new THREE.Vector3(...(view.from ?? FRONT)).normalize(), [view]);
  const place = (p: THREE.Vector3) => p.clone().sub(scene.middle).multiplyScalar(scene.scale);
  const anchors = useMemo(() => {
    // Only solid parts can hide a number: see-through and hidden ones cannot.
    const solid = scene.meshes.filter((m) => m.part && !matchesAny(view.hide, m.part.id) && !matchesAny(view.ghost, m.part.id)).map((m) => m.mesh);
    const reach = (2.5 * scene.radius) / scene.scale;
    const taken: THREE.Vector3[] = [];
    return model.parts.map((part) => {
      const own = scene.meshes.filter((m) => m.part?.id === part.id).map((m) => m.mesh);
      if (!own.length || matchesAny(view.hide, part.id)) return null;
      const at = anchor(own, solid, from, reach, taken);
      if (!matchesAny(view.ghost, part.id)) taken.push(at);
      return at;
    });
  }, [scene, model, view, from]);
  const shown = (part: ModelPart) => !view.hide?.includes(part.id) && !view.ghost?.includes(part.id);

  // Stand where the view asks, far enough to see the whole model.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const half = (c.fov * Math.PI) / 360;
    const narrow = Math.min(half, Math.atan(Math.tan(half) * (size.width / size.height)));
    c.position.copy(from).multiplyScalar((scene.radius * 0.92) / Math.sin(narrow));
    c.lookAt(0, 0, 0);
    controls?.target.set(0, 0, 0);
    controls?.update();
    invalidate();
  }, [camera, controls, from, scene, size.width, size.height, invalidate]);

  const last = useRef('');
  useFrame((state) => {
    const v = new THREE.Vector3();
    const spots = anchors.map((a) => {
      if (!a) return null;
      v.copy(place(a)).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    });
    state.gl.domElement.dataset.spots = JSON.stringify(spots);
    const at = spots[model.parts.findIndex((p) => p.id === chosen)];
    const found = at ? { x: at[0]!, y: at[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  return (
    <>
      <group scale={scene.scale} position={scene.middle.clone().multiplyScalar(-scene.scale)}>
        {scene.meshes.map(({ mesh, part }, i) => {
          if (part ? view.hide?.includes(part.id) : model.rest === 'hide') return null;
          const tappable = !!part && shown(part);
          return (
            <mesh key={mesh.uuid} geometry={mesh.geometry} material={materials[i]} matrix={mesh.matrixWorld} matrixAutoUpdate={false}
              renderOrder={part && view.ghost?.includes(part.id) ? 2 : 0}
              raycast={tappable ? THREE.Mesh.prototype.raycast : () => null}
              onClick={tappable ? (e) => { e.stopPropagation(); onChoose(part.id); } : undefined} />
          );
        })}
      </group>
      {model.parts.map((part, i) => anchors[i] && (shown(part) || chosen === part.id) && !view.hide?.includes(part.id) && (
        <Badge key={part.id} at={place(anchors[i]!).toArray()} n={i + 1} on={chosen === part.id} onClick={() => onChoose(part.id)} />
      ))}
    </>
  );
}

export function ModelStage(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const part = props.model.parts.find((p) => p.id === props.chosen);
  const real = part?.real;
  return (
    <div ref={box} className="stage3d" role="img" aria-label="A 3D model. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 9], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Organ {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={2.5} maxDistance={40} />
      </Canvas>
      {part && real && spot && (
        <Lens area={area} name={part.name} note={`Real photo: ${real.from}`} spot={spot} photo={real} scale={lensSize(area.w, area.h) / real.span}
          ring={22} onClose={() => props.onChoose(null)} />
      )}
    </div>
  );
}
