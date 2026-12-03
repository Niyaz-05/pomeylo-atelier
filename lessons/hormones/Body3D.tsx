/**
 * A see-through body with its hormone glands (public/models/body.glb, made by make-body.mjs). Choosing a gland
 * brings the camera to it. In the fright view the heart beats faster and beads of adrenaline leave the adrenals.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Badge } from '../../src/engine/three/Badge';
import { Lighting } from '../../src/engine/three/Lighting';
import { makeTissueMaterial, type TissueLook } from '../../src/engine/three/tissue';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import { FRIGHT_PARTS, GLANDS } from './content';

interface Props { view: 'glands' | 'fright'; fright: boolean; chosen: string | null; onChoose: (id: string | null) => void }
interface Found { x: number; y: number }

const LOOKS: Record<string, TissueLook> = {
  pituitary: { color: '#d9567a', roughness: 0.4 }, thyroid: { color: '#a83b3b', roughness: 0.4 },
  'adrenal-left': { color: '#e0a32e', roughness: 0.45 }, 'adrenal-right': { color: '#e0a32e', roughness: 0.45 },
  pancreas: { color: '#e8b274', roughness: 0.5 }, hypothalamus: { color: '#b27fb8' }, pineal: { color: '#8d72c4' }, thymus: { color: '#d79a8e' },
  heart: { color: '#9c3a33', roughness: 0.36 }, kidneys: { color: '#7d352d', roughness: 0.36 }, stomach: { color: '#d19a8c' },
  airways: { color: '#d8c8bc' }, bones: { color: '#e6dcc8', roughness: 0.7, clearcoat: 0 }, arteries: { color: '#b8322c' }, veins: { color: '#3d5a9e' },
};
/** See-through amounts: the surroundings stay faint so that the glands show. */
const FADE: Record<string, number> = { stomach: 0.18, airways: 0.45, bones: 0.13, arteries: 0.32, veins: 0.22, heart: 0.5, kidneys: 0.55 };

const skinMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, 0.06 + 0.6 * pow(edge, 2.2));\n#include <colorspace_fragment>\n}',
});

/** Where the camera looks for each choice: the middle, and the height and width of what must fit. */
const FRAMES: Record<string, [number, number, number, number, number]> = {
  all: [0, 1.31, 0, 0.86, 0.46],
  pituitary: [0, 1.6, 0, 0.24, 0.22], hypothalamus: [0, 1.61, 0, 0.24, 0.22], pineal: [0, 1.61, -0.02, 0.24, 0.22],
  thyroid: [0, 1.47, 0, 0.22, 0.22], thymus: [0, 1.36, 0.02, 0.3, 0.28], adrenal: [0, 1.14, 0, 0.28, 0.28], pancreas: [0.01, 1.13, 0.02, 0.26, 0.28],
  fright: [0, 1.22, 0, 1.05, 0.6],
};

/** Paths of the adrenaline beads: from each adrenal up to the heart, then out to head, arms and legs. */
const ROUTES = (() => {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ends: [number, number, number][][] = [
    [[0, 1.42, 0], [0.02, 1.55, 0.01]], [[0.1, 1.4, -0.01], [0.2, 1.25, -0.02], [0.25, 1.05, -0.01]], [[-0.1, 1.4, -0.01], [-0.2, 1.25, -0.02], [-0.25, 1.05, -0.01]],
    [[0, 1.12, -0.02], [0.08, 0.92, 0], [0.09, 0.7, 0]], [[0, 1.12, -0.02], [-0.08, 0.92, 0], [-0.09, 0.7, 0]],
  ];
  return ends.map((end, i) => {
    const side = i % 2 ? 1 : -1;
    return new THREE.CatmullRomCurve3([v(side * 0.048, 1.155, -0.018), v(-0.015, 1.2, -0.02), v(0.02, 1.3, 0.03), ...end.map((p) => v(...p))]);
  });
})();
const PER = 14;

function Body({ view, fright, chosen, onChoose, onSpot }: Props & { onSpot: (s: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, '/models/body.glb');
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  const model = useMemo(() => {
    const shapes: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
      shapes[o.name] = o.geometry;
    });
    const materials: Record<string, THREE.Material> = { skin: skinMaterial() };
    for (const [name, look] of Object.entries(LOOKS)) materials[name] = makeTissueMaterial(look, false);
    const centres: Record<string, THREE.Vector3> = {};
    for (const [name, g] of Object.entries(shapes)) { g.computeBoundingBox(); centres[name] = g.boundingBox!.getCenter(new THREE.Vector3()); }
    return { shapes, materials, centres };
  }, [gltf]);
  useEffect(() => () => Object.values(model.materials).forEach((m) => m.dispose()), [model]);

  // Number places: the front of each gland; the two adrenals share one on the figure's left.
  const anchors = useMemo(() => GLANDS.map((g) => {
    const name = g.id === 'adrenal' ? 'adrenal-left' : g.nodes[0];
    if (!name) return null;
    const box = model.shapes[name]!.boundingBox!, p = model.centres[name]!.clone();
    p.z = box.max.z;
    if (g.id === 'pancreas') p.x += 0.035;
    if (g.id === 'hypothalamus') { p.y = box.max.y + 0.012; p.x -= 0.022; }
    if (g.id === 'pineal') { p.y += 0.018; p.z = box.min.z; p.x += 0.022; }
    if (g.id === 'pituitary') p.y -= 0.01;
    return p;
  }), [model]);

  useEffect(() => {
    for (const [name, m] of Object.entries(model.materials)) {
      if (name === 'skin') continue;
      const material = m as THREE.MeshPhysicalMaterial;
      const gland = GLANDS.find((g) => g.nodes.includes(name));
      const on = view === 'glands' ? !!gland && gland.id === chosen
        : (chosen === 'adrenals' && name.startsWith('adrenal')) || (chosen === 'heart' && name === 'heart');
      let opacity = FADE[name] ?? 1;
      if (view === 'glands' && chosen && chosen !== 'gonads' && !on) opacity = gland ? 0.3 : opacity * 0.6;
      if (view === 'fright' && name === 'heart') opacity = 0.96;
      if (view === 'fright' && gland && !name.startsWith('adrenal')) opacity = 0.15;
      const clear = opacity < 0.99;
      if (material.transparent !== clear) { material.transparent = clear; material.needsUpdate = true; }
      material.opacity = opacity;
      material.depthWrite = !clear;
      material.emissive.set(on ? '#ffb020' : '#000000');
      material.emissiveIntensity = on ? 0.35 : 0;
    }
    invalidate();
  }, [model, view, chosen, invalidate]);

  const goal = useMemo(() => {
    const key = view === 'fright' ? 'fright' : chosen && FRAMES[chosen] ? chosen : 'all';
    const [x, y, z, tall, wide] = FRAMES[key]!;
    const target = new THREE.Vector3(x, y, z);
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(tall / 2 / tan, wide / 2 / (tan * (size.width / size.height))) * 1.06;
    // The glands deep in the head are seen from the side, where they are clear of one another.
    const way = key === 'pineal' || key === 'pituitary' || key === 'hypothalamus' ? new THREE.Vector3(1, 0.05, 0.35) : new THREE.Vector3(0.05, 0.02, 1);
    return { target, position: target.clone().add(way.normalize().multiplyScalar(distance)) };
  }, [view, chosen, camera, size.width, size.height]);
  const moving = useRef(true), first = useRef(true);
  useEffect(() => { moving.current = true; invalidate(); }, [goal, controls, invalidate]);
  useEffect(() => invalidate(), [fright, invalidate]);

  const heart = useRef<THREE.Group>(null), beads = useRef<THREE.InstancedMesh>(null);
  const beat = useRef(0), flow = useRef(0), last = useRef('');
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    if (view === 'fright') {
      beat.current += step * (fright ? 2.2 : 1.1);
      flow.current = fright ? flow.current + step * 0.22 : 0;
      heart.current?.scale.setScalar(1 - 0.07 * Math.max(0, Math.sin(beat.current * Math.PI * 2)) ** 3);
      ROUTES.forEach((route, r) => {
        for (let i = 0; i < PER; i++) {
          const t = flow.current - i / PER;
          if (t > 0) { route.getPointAt(t % 1, dummy.position); dummy.scale.setScalar(1); }
          else dummy.scale.setScalar(0);
          dummy.updateMatrix();
          beads.current?.setMatrixAt(r * PER + i, dummy.matrix);
        }
      });
      if (beads.current) beads.current.instanceMatrix.needsUpdate = true;
      gl.domElement.dataset.beat = beat.current.toFixed(2);
      state.invalidate();
    } else heart.current?.scale.setScalar(1);
    if (moving.current && controls) {
      const k = first.current ? 1 : 1 - Math.exp(-6 * step);
      camera.position.lerp(goal.position, k);
      controls.target.lerp(goal.target, k);
      controls.update();
      first.current = false;
      moving.current = camera.position.distanceTo(goal.position) > 0.002;
      state.invalidate();
    }
    const project = (p: THREE.Vector3) => { const v = p.clone().project(state.camera); return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)]; };
    gl.domElement.dataset.spots = JSON.stringify(view === 'glands' ? anchors.map((a) => (a ? project(a) : null)) : []);
    const at = view === 'glands' && !moving.current ? anchors[GLANDS.findIndex((g) => g.id === chosen)] : null;
    const found = at ? { x: project(at)[0]!, y: project(at)[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  const pick = (name: string) => {
    const gland = GLANDS.find((g) => g.nodes.includes(name));
    const id = view === 'glands' ? gland?.id : name.startsWith('adrenal') ? 'adrenals' : name === 'heart' ? 'heart' : undefined;
    return id
      ? { raycast: THREE.Mesh.prototype.raycast, onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); onChoose(id); } }
      : { raycast: () => null, onClick: undefined };
  };
  const mesh = (name: string, order = 0) => <mesh key={name} geometry={model.shapes[name]} material={model.materials[name]} renderOrder={order} {...pick(name)} />;
  const c = model.centres.heart!;
  return (
    <group>
      {['pituitary', 'hypothalamus', 'pineal', 'thyroid', 'thymus', 'pancreas', 'adrenal-left', 'adrenal-right'].map((n) => mesh(n))}
      {mesh('kidneys', 1)}{mesh('arteries', 2)}{mesh('veins', 2)}{mesh('stomach', 3)}{mesh('airways', 3)}{mesh('bones', 4)}
      <group position={c}><group ref={heart}><group position={c.clone().negate()}>{mesh('heart', 3)}</group></group></group>
      <mesh geometry={model.shapes.skin} material={model.materials.skin} renderOrder={6} raycast={() => null} />
      {view === 'fright' && (
        <instancedMesh ref={beads} args={[undefined, undefined, ROUTES.length * PER]} renderOrder={7} frustumCulled={false} raycast={() => null}>
          <sphereGeometry args={[0.0065, 12, 10]} />
          <meshStandardMaterial color="#ffb619" emissive="#c77800" emissiveIntensity={0.7} />
        </instancedMesh>
      )}
      {view === 'glands' && GLANDS.map((g, i) => {
        const at = anchors[i];
        // Close to one gland, only its own number is of use.
        if (!at || (chosen && chosen !== 'gonads' && chosen !== g.id)) return null;
        return <Badge key={g.id} at={at.toArray()} n={i + 1} on={chosen === g.id} onClick={() => onChoose(g.id)} />;
      })}
      {view === 'fright' && FRIGHT_PARTS.slice(0, 2).map((p, i) => (
        <Badge key={p.id} at={i === 0 ? [0.075, 1.16, 0.01] : [0.05, 1.31, 0.08]} n={i + 1} on={chosen === p.id} onClick={() => onChoose(p.id)} />
      ))}
    </group>
  );
}

export function Body3D(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const gland = props.view === 'glands' ? GLANDS.find((g) => g.id === props.chosen) : undefined;
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through human body with the hormone glands. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 1.31, 3], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Body {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.3} maxDistance={8} />
      </Canvas>
      {gland?.real && spot && (
        <Lens area={area} name={gland.name} note={`Real photo: ${gland.real.from}`} spot={spot} photo={gland.real} scale={lensSize(area.w, area.h) / gland.real.span}
          ring={24} onClose={() => props.onChoose(null)} />
      )}
    </div>
  );
}
