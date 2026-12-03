/**
 * The egg's journey drawn on the female organs: the egg (much enlarged) moves along the path traced
 * through the left fallopian tube; the uterus wall is see-through so that the lining can be watched.
 */
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lighting } from '../../src/engine/three/Lighting';
import { matches } from '../../src/engine/three/ModelStage';
import { hasTissueData, makeTissueMaterial } from '../../src/engine/three/tissue';
import { MODELS } from './content';
import { journey, MEET } from './journey';
import route from './route.json';

const model = MODELS.female;
const SEE_THROUGH: Record<string, number> = { uterus: 0.17, cervix: 0.25, tube: 0.5, vagina: 0.45 };
const point = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);
/** Where the shed lining goes: space of the uterus, then the cervix, then down the vagina (metres, the model's own). */
const DOWN = new THREE.CatmullRomCurve3([[-0.013, 0.027, 0.008], [-0.011, 0.0145, -0.012], [-0.011, 0.007, -0.025], [-0.012, -0.022, -0.017], [-0.013, -0.055, -0.01]].map(point));

function along(points: number[][], f: number): THREE.Vector3 {
  const v = points.map(point);
  const lengths = v.slice(1).map((p, i) => p.distanceTo(v[i]!));
  let left = f * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]!) return v[i]!.clone().lerp(v[i + 1]!, left / (lengths[i] || 1));
    left -= lengths[i]!;
  }
  return v.at(-1)!.clone();
}

/** A zygote is one cell; an embryo is drawn as a small ball of cells. */
const CLUMP: [number, number, number][] = [[0, 0, 0], [1, 0.2, 0], [-0.8, 0.5, 0.3], [0.1, -0.9, 0.4], [0.2, 0.7, 0.8], [-0.5, -0.4, -0.7], [0.5, -0.1, -0.9]];

function Organs({ fertilised, time }: { fertilised: boolean; time: number }) {
  const gltf = useLoader(GLTFLoader, model.url);
  const { camera, size, invalidate } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const s = journey(fertilised, time);

  const scene = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const meshes: { mesh: THREE.Mesh; id: string; material: THREE.Material }[] = [];
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const part = model.parts.find((p) => p.nodes.some((n) => matches(n, o.name)));
      const material = makeTissueMaterial(part?.look ?? { color: '#c9a99c' }, hasTissueData(o));
      const opacity = part ? SEE_THROUGH[part.id] : 0.2;
      if (opacity) { material.transparent = true; material.opacity = opacity; material.depthWrite = false; }
      meshes.push({ mesh: o, id: part?.id ?? 'rest', material });
    });
    const box = new THREE.Box3();
    meshes.forEach((m) => box.expandByObject(m.mesh));
    return { meshes, middle: box.getCenter(new THREE.Vector3()), extent: box.getSize(new THREE.Vector3()) };
  }, [gltf]);
  useEffect(() => () => scene.meshes.forEach((m) => m.material.dispose()), [scene]);

  const scale = 4 / Math.max(scene.extent.x, scene.extent.y, scene.extent.z);
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const half = Math.tan((c.fov * Math.PI) / 360);
    const w = scene.extent.x * scale, h = scene.extent.y * scale;
    const far = Math.max(h / 2 / half, w / 2 / (half * (size.width / size.height))) * 1.12;
    c.position.set(0, 0.68, 0.73).normalize().multiplyScalar(far);
    c.lookAt(0, 0, 0);
    controls?.target.set(0, 0, 0);
    controls?.update();
    invalidate();
  }, [camera, controls, scene, scale, size.width, size.height, invalidate]);

  const second = s.step === 'moving' || s.toUterus > 0;
  // The two traced paths do not meet exactly: while the egg waits, it eases from the end of one to the start of the other.
  const waiting = s.toMeet === 1 && !second;
  const egg = second ? along(route.embryo, s.toUterus) : waiting ? along(route.egg, 1).lerp(along(route.embryo, 0), 0.5) : along(route.egg, s.toMeet);
  const r = 0.0026;
  const embryo = fertilised && (s.step === 'moving' || s.step === 'implanted' || s.step === 'growing');
  const gone = !fertilised && s.step === 'shed';
  const joined = fertilised && time >= MEET;
  // The sperm is only shown close to the egg, in the tube.
  const nearness = Math.min(1, Math.max(0, (time - 0.22) / (MEET - 0.22)));
  const sperm = fertilised && s.step === 'tube' && nearness > 0;

  // The lining fades as it is shed.
  scene.meshes.forEach(({ id, material }) => { if (id === 'lining') { material.transparent = true; material.opacity = 1 - 0.8 * s.shed; } });
  useEffect(() => invalidate());

  return (
    <group scale={scale} position={scene.middle.clone().multiplyScalar(-scale)}>
      {scene.meshes.map(({ mesh, id, material }) => (
        <mesh key={mesh.uuid} geometry={mesh.geometry} material={material} matrix={mesh.matrixWorld} matrixAutoUpdate={false}
          renderOrder={SEE_THROUGH[id] || id === 'rest' ? 2 : 0} />
      ))}
      {!gone && (
        <group position={egg}>
          {(embryo ? CLUMP : CLUMP.slice(0, 1)).map((c, i) => (
            <mesh key={i} position={[c[0] * r * 0.55, c[1] * r * 0.55, c[2] * r * 0.55]} renderOrder={5}>
              <sphereGeometry args={[embryo ? r * 0.85 : r, 24, 16]} />
              {/* Drawn over the organs, so that the egg is never lost inside a tube. */}
              <meshStandardMaterial color={joined ? '#ffd24a' : '#fff1c4'} emissive="#b07a10" emissiveIntensity={0.55} roughness={0.35} depthTest={false} transparent />
            </mesh>
          ))}
        </group>
      )}
      {sperm && (
        <mesh position={egg.clone().add(new THREE.Vector3(-0.007, -0.006, 0.002).multiplyScalar(1 - nearness * 0.7))} renderOrder={6}>
          <sphereGeometry args={[0.0011, 16, 12]} />
          <meshBasicMaterial color="#7fd0ff" depthTest={false} transparent />
        </mesh>
      )}
      {gone && Array.from({ length: 14 }, (_, i) => {
        const f = s.shed * 1.5 - i * 0.036;
        if (f <= 0 || f > 1) return null;
        const p = DOWN.getPoint(f);
        p.x += Math.sin(i * 2.4) * 0.0022;
        return (
          <mesh key={i} position={p} renderOrder={5}>
            <sphereGeometry args={[0.0013 + (i % 3) * 0.0003, 12, 10]} />
            <meshStandardMaterial color="#b3202e" emissive="#5a0a12" depthTest={false} transparent />
          </mesh>
        );
      })}
    </group>
  );
}

export function JourneyStage(props: { fertilised: boolean; time: number }) {
  return (
    <div className="stage3d" role="img" aria-label="A model of the egg’s journey. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 9], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}><Organs {...props} /></Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={2.5} maxDistance={30} />
      </Canvas>
    </div>
  );
}
