/**
 * The focusing model in 3D: the cut eye, with light rays drawn on the cut face, a spectacle lens in front,
 * the eye lens made thicker or thinner and the iris opened or closed. All changes are made larger than life.
 */
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lighting } from '../../src/engine/three/Lighting';
import { hasTissueData, makeTissueMaterial } from '../../src/engine/three/tissue';
import { MODELS } from './content';
import { AXIS, LENS, meet, rays } from './rays';
import { focus, type Setting } from './seeing';

const LAYER = 0.0009;
const S = 100;

/** A plain x, y, z list, however the file packs its corners. */
const corners = (p: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => Float32Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(Math.floor(i / 3), i % 3));

function Eye({ setting, front }: { setting: Setting; front: boolean }) {
  const gltf = useLoader(GLTFLoader, front ? '/models/eye.glb' : '/models/eye-cut.glb');
  const { invalidate } = useThree();
  const f = focus(setting);
  const meshes = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const model = front ? MODELS.outside! : MODELS.cut!;
    const out: { name: string; geometry: THREE.BufferGeometry; rest: Float32Array; material: THREE.Material }[] = [];
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const part = model.parts.find((p) => p.nodes.includes(o.name));
      if (!part || (front && !['iris', 'pupil', 'sclera'].includes(part.id))) return;
      const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld);
      const material = makeTissueMaterial(part.look, hasTissueData(o));
      if (part.id === 'jelly') { material.transparent = true; material.opacity = 0.12; material.depthWrite = false; }
      out.push({ name: o.name, geometry, rest: corners(geometry.getAttribute('position')), material });
    });
    return out;
  }, [gltf, front]);
  useEffect(() => () => meshes.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }), [meshes]);

  useEffect(() => {
    // The eye looks along x in the cut model and along z in the whole one.
    const [u, v] = front ? [0, 1] : [1, 2];
    const [cu, cv] = front ? [-0.0005, 0] : [AXIS, -0.0002];
    for (const m of meshes) {
      const p = m.geometry.getAttribute('position'), a = Float32Array.from(m.rest);
      const iris = m.name.endsWith('iris'), lens = m.name.endsWith('lens') && !front;
      if (!iris && !lens) continue;
      const radius = (i: number) => Math.hypot(m.rest[i * 3 + u]! - cu, m.rest[i * 3 + v]! - cv);
      let inner = Infinity, outer = 0;
      if (iris) for (let i = 0; i < p.count; i++) { inner = Math.min(inner, radius(i)); outer = Math.max(outer, radius(i)); }
      for (let i = 0; i < p.count; i++) {
        if (lens) { a[i * 3] = LENS + (m.rest[i * 3]! - LENS) * (0.82 + f.lens * 0.12); continue; }
        const r = radius(i) || 1e-6, wanted = 0.0009 + 0.0027 * f.pupil;
        const to = r + (wanted - inner) * ((outer - r) / (outer - inner));
        a[i * 3 + u] = cu + (m.rest[i * 3 + u]! - cu) * (to / r);
        a[i * 3 + v] = cv + (m.rest[i * 3 + v]! - cv) * (to / r);
      }
      for (let i = 0; i < p.count; i++) p.setXYZ(i, a[i * 3]!, a[i * 3 + 1]!, a[i * 3 + 2]!);
      if (p instanceof THREE.InterleavedBufferAttribute) p.data.needsUpdate = true; else p.needsUpdate = true;
      m.geometry.computeBoundingSphere();
    }
    invalidate();
  }, [meshes, front, f.lens, f.pupil, invalidate]);

  return <>{meshes.map((m) => <mesh key={m.name} geometry={m.geometry} material={m.material} renderOrder={m.material.transparent ? 2 : 0} />)}</>;
}

function Rod({ a, b, colour }: { a: [number, number]; b: [number, number]; colour: string }) {
  const x = b[0] - a[0], y = b[1] - a[1];
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, LAYER]} rotation={[0, 0, Math.atan2(y, x) - Math.PI / 2]} renderOrder={4}>
      <cylinderGeometry args={[0.00015, 0.00015, Math.hypot(x, y), 8]} />
      <meshBasicMaterial color={colour} toneMapped={false} depthTest={false} transparent />
    </mesh>
  );
}

/** A spectacle lens, cut through: thin in the middle (concave) or thick in the middle (convex). */
function Spectacle({ kind }: { kind: 'concave' | 'convex' }) {
  const geometry = useMemo(() => {
    const h = 0.0095, shape = new THREE.Shape();
    const [edge, mid] = kind === 'concave' ? [0.0022, 0.0004] : [0.0003, 0.0023];
    // A quadratic curve reaches half way to its middle point.
    shape.moveTo(-edge, -h);
    shape.quadraticCurveTo(-(2 * mid - edge), 0, -edge, h);
    shape.lineTo(edge, h);
    shape.quadraticCurveTo(2 * mid - edge, 0, edge, -h);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0002, bevelThickness: 0.0002, curveSegments: 32 });
  }, [kind]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={[-0.0198, AXIS, -0.0022]} renderOrder={3}>
      <meshPhysicalMaterial color="#a9d8f0" roughness={0.05} clearcoat={1} transparent opacity={0.45} depthWrite={false} />
    </mesh>
  );
}

const TOP = '#ffd24a', BOTTOM = '#5fe0ff';
function Light({ setting }: { setting: Setting }) {
  return (
    <>
      {([[-0.0022, TOP], [0.0022, BOTTOM]] as const).map(([image, colour]) => rays(setting, image).map((path, i) => (
        <group key={`${colour}${i}`}>{path.slice(1).map((b, j) => <Rod key={j} a={path[j]!} b={b} colour={colour} />)}</group>
      )))}
      {/* the places where the rays meet */}
      {[-0.0022, 0.0022].map((image) => (
        <mesh key={image} position={[meet(focus(setting).error), AXIS + image, LAYER]} renderOrder={5}>
          <sphereGeometry args={[0.0004, 16, 12]} />
          <meshBasicMaterial color="#ffffff" depthTest={false} transparent toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/** Looks straight at the picture, far enough to hold all of it. */
function Rig({ front }: { front: boolean }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360), aspect = size.width / size.height;
    const [w, h, x] = front ? [2.8, 2.8, 0] : [4.45, 2.6, -0.8];
    const far = Math.max(h / 2 / tan, w / 2 / (tan * aspect));
    c.position.set(x, 0, far + (front ? 1.2 : 0));
    c.lookAt(x, 0, 0);
    invalidate();
  }, [camera, front, size.width, size.height, invalidate]);
  return null;
}

export function SeeStage({ setting, front }: { setting: Setting; front: boolean }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 9], fov: 30 }} gl={{ antialias: true, alpha: true }}>
      <Lighting />
      <group scale={S}>
        <Suspense fallback={null}>
          <Eye key={String(front)} setting={setting} front={front} />
          {!front && <Light setting={setting} />}
          {!front && setting.glasses !== 'none' && <Spectacle kind={setting.glasses} />}
        </Suspense>
      </group>
      <Rig front={front} />
    </Canvas>
  );
}
