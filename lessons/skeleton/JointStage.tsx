/** The real 3D skeleton with one joint in view; the bones beyond that joint can be moved. */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lighting } from '../../src/engine/three/Lighting';
import { matches } from '../../src/engine/three/ModelStage';
import { applyQuality, hasTissueData, makeTissueMaterial, quality, type TissueLook, type TissueMaterial } from '../../src/engine/three/tissue';
import { SKULL_BONES } from './bones';
import { BONE, CARTILAGE, GUM, TOOTH } from './content';
import { amountAt, joint, pose, type JointId, type Motion } from './joints';

const URL = '/models/skeleton.glb';
/** Colours that tell the separate skull bones apart. */
const SKULL_TINTS: Record<string, string> = { frontal: '#d9b57c', parietal: '#9fb3a0', temporal: '#c69584', occipital: '#a7a2c0', sphenoid: '#d1c37e', zygomatic: '#b9a0b4', maxilla: '#e0cfa8', mandible: '#c8b490' };

const lookFor = (name: string): TissueLook =>
  name.startsWith('tooth') ? TOOTH : name.startsWith('gingiva') ? GUM : name.startsWith('disc-') || name.startsWith('costal') ? CARTILAGE : BONE;

/** The bone on the near side of each joint stays bright; the rest steps back. */
const HOLDS: Partial<Record<JointId, string[]>> = { elbow: ['humerus-right'], knee: ['femur-right'], shoulder: ['scapula-right'], hip: ['hip-bone-right'], neck: ['c2'] };

/** The hinge line, turning line or ball centre of each joint, drawn over the bones. */
const MARKS: Partial<Record<JointId, { at: [number, number, number]; along?: [number, number, number]; long?: number }>> = {
  elbow: { at: [-0.2089, 0.258, -0.0395], along: [0.989, -0.102, 0.105], long: 0.14 },
  knee: { at: [-0.0741, -0.4013, -0.0329], along: [1, 0, -0.041], long: 0.17 },
  neck: { at: [-0.001, 0.7, -0.032], along: [0, 1, 0], long: 0.2 },
  shoulder: { at: [-0.1618, 0.5323, -0.0331] },
  hip: { at: [-0.0873, 0.0284, -0.0301] },
};

export interface JointProps { id: JointId; motion: Motion | null; still: boolean }

function Scene({ id, motion, still }: JointProps) {
  const gltf = useLoader(GLTFLoader, URL);
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const chosen = joint(id);

  const parts = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const out: { mesh: THREE.Mesh; name: string; rest: THREE.Matrix4; centre: THREE.Vector3 }[] = [];
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.computeBoundingBox();
      out.push({ mesh: o, name: o.name, rest: o.matrixWorld.clone(), centre: o.geometry.boundingBox!.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld) });
    });
    return out;
  }, [gltf]);

  const materials = useMemo(() => parts.map(({ mesh, name }) => {
    const m = makeTissueMaterial(lookFor(name), hasTissueData(mesh));
    m.userData.base = m.color.clone();
    return m;
  }), [parts]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  useEffect(() => quality.subscribe((level) => { materials.forEach((m) => applyQuality(m as TissueMaterial, level)); invalidate(); }), [materials, invalidate]);

  useEffect(() => {
    parts.forEach(({ name }, i) => {
      const m = materials[i]!, base = m.userData.base as THREE.Color;
      const moves = chosen.moving.some((p) => matches(p, name));
      const tint = id === 'skull' ? SKULL_TINTS[name.replace(/-(left|right)$/, '')] : undefined;
      if (tint && SKULL_BONES.includes(name)) m.color.set(tint);
      else if (moves) m.color.copy(base).lerp(new THREE.Color('#f0a23c'), 0.45);
      else m.color.copy(base).multiplyScalar(id === 'skull' || HOLDS[id]?.includes(name) ? 1 : 0.45);
    });
    invalidate();
  }, [parts, materials, chosen, id, invalidate]);

  // Stand where the whole joint, and the room it moves in, can be seen.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera, f = chosen.frame;
    const half = Math.tan((c.fov * Math.PI) / 360);
    const away = Math.max(f.tall / 2 / half, f.wide / 2 / half / (size.width / size.height));
    const at = new THREE.Vector3(...f.at);
    c.position.set(...f.from).normalize().multiplyScalar(away).add(at);
    c.near = 0.01;
    c.updateProjectionMatrix();
    c.lookAt(at);
    controls?.target.copy(at);
    controls?.update();
    invalidate();
  }, [camera, controls, chosen, size.width, size.height, invalidate]);

  // One mesh per bone, so that each bone's place can be set every frame.
  const meshes = useMemo(() => parts.map(({ mesh, rest }, i) => {
    const m = new THREE.Mesh(mesh.geometry, materials[i]);
    m.matrixAutoUpdate = false;
    m.matrix.copy(rest);
    return m;
  }), [parts, materials]);

  const time = useRef(0);
  useEffect(() => { time.current = 0; invalidate(); }, [id, motion, invalidate]);
  useFrame((_, dt) => {
    time.current += Math.min(dt, 0.05);
    const amount = motion ? (still ? 1 : amountAt(motion, time.current)) : 0;
    const moved = pose(id, motion, amount);
    let far = 0;
    const v = new THREE.Vector3();
    for (const [i, { name, rest, centre }] of parts.entries()) {
      const mesh = meshes[i]!;
      // tooth-* and gingiva-* stand for all of them.
      const m = moved.get(name) ?? moved.get(`${name.split('-')[0]}-*`);
      mesh.matrix.copy(rest);
      if (m) { mesh.matrix.premultiply(m); far = Math.max(far, v.copy(centre).applyMatrix4(m).distanceTo(centre)); }
      mesh.matrixWorldNeedsUpdate = true;
    }
    gl.domElement.dataset.joint = id;
    const most = Math.max(far * 1000, Number(gl.domElement.dataset.most ?? 0));
    gl.domElement.dataset.moved = (far * 1000).toFixed(0);
    gl.domElement.dataset.most = gl.domElement.dataset.key === `${id}:${motion}` ? most.toFixed(0) : (far * 1000).toFixed(0);
    gl.domElement.dataset.key = `${id}:${motion}`;
    if (motion && !still && moved.size) invalidate();
  });

  const mark = MARKS[id];
  const turn = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...(mark?.along ?? [0, 1, 0])).normalize()), [mark]);
  return (
    <>
      {meshes.map((m) => <primitive key={m.uuid} object={m} />)}
      {mark && (
        <mesh position={mark.at} quaternion={turn} renderOrder={5}>
          {mark.along ? <cylinderGeometry args={[0.0028, 0.0028, mark.long, 10]} /> : <sphereGeometry args={[0.011, 24, 16]} />}
          <meshBasicMaterial color="#4fe3ff" transparent opacity={0.9} depthTest={false} toneMapped={false} />
        </mesh>
      )}
    </>
  );
}

export function JointStage(props: JointProps) {
  return (
    <div className="stage3d" role="img" aria-label={`A 3D skeleton showing the ${joint(props.id).name.toLowerCase()}. Drag to turn it.`}>
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 3], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}><Scene {...props} /></Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.2} maxDistance={8} />
      </Canvas>
    </div>
  );
}
