/**
 * A see-through human body (public/models/body.glb). The tissue being looked at is drawn solid, in
 * real-tissue colours, and the rest is taken away; a real photograph of the tissue opens in a circle.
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
import { PLACES, type Place } from './content';
import { ORGANS, view, type Kind, type Organ } from './tissues';

const LOOKS: Record<Organ, TissueLook> = {
  bones: { color: '#d9c49a', roughness: 0.55, clearcoat: 0.25, sheen: 0.2, rim: 0.12, rimColor: '#fff0d0' },
  cartilage: { color: '#8fc4c6', roughness: 0.3, clearcoat: 0.7, sheen: 0.2, rim: 0.3, rimColor: '#d9ffff' },
  tendons: { color: '#e6dcc2', roughness: 0.35, clearcoat: 0.6, sheen: 0.3, rim: 0.2 },
  muscles: { color: '#9a3a30', roughness: 0.45, clearcoat: 0.45, sheen: 0.35, sheenColor: '#ffb9a8', rim: 0.28 },
  heart: { color: '#8c2f2b', roughness: 0.38, clearcoat: 0.65, sheen: 0.35, rim: 0.32 },
  vessels: { color: '#b8271f', roughness: 0.4, clearcoat: 0.55, rim: 0.3 },
  veins: { color: '#31498f', roughness: 0.4, clearcoat: 0.55, rim: 0.3, rimColor: '#8fa6ff' },
  stomach: { color: '#c9746a', roughness: 0.36, clearcoat: 0.65, sheen: 0.4, rim: 0.3 },
  intestines: { color: '#cc8275', roughness: 0.36, clearcoat: 0.65, sheen: 0.4, rim: 0.3 },
  brain: { color: '#c99a92', roughness: 0.42, clearcoat: 0.55, sheen: 0.45, rim: 0.28 },
};

/** Glass skin: clear where seen face on, visible at the edges of the figure. */
const glassSkin = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, 0.06 + 0.6 * pow(edge, 2.2));\n#include <colorspace_fragment>\n}',
});

/** Cuts the muscles away from half the body (1), or opens an oval window in the front of the trunk (2). */
function cuttable(material: THREE.Material, cut: { value: number }) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.uCut = cut;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBody;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBody = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uCut; varying vec3 vBody;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (uCut > 0.5 && uCut < 1.5 && vBody.x > 0.0) discard;
        if (uCut > 1.5 && vBody.z > -0.025 && pow(vBody.x / 0.125, 2.0) + pow((vBody.y - 1.14) / 0.31, 2.0) < 1.0) discard;`);
  };
  material.customProgramCacheKey = () => 'tissue-cut';
}

/** The corner of a part nearest to a point, so that a number or a ring always sits on the part itself. */
function nearest(geometry: THREE.BufferGeometry, near: [number, number, number]) {
  const p = geometry.getAttribute('position'), want = new THREE.Vector3(...near), v = new THREE.Vector3(), best = new THREE.Vector3();
  let least = Infinity;
  for (let i = 0; i < p.count; i++) {
    const d = v.fromBufferAttribute(p, i).distanceToSquared(want);
    if (d < least) { least = d; best.copy(v); }
  }
  return best;
}

export interface BodyProps { kind: Kind | null; place: Place | null; circle: boolean; onChoose: (id: string) => void; onCircle: (open: boolean) => void }
interface Found { x: number; y: number }

function Body({ kind, place, circle, onChoose, onSpot }: BodyProps & { onSpot: (spot: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, '/models/body.glb');
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const cut = useRef({ value: 0 });

  const model = useMemo(() => {
    const shapes: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
      shapes[o.name] = o.geometry;
    });
    const organs = Object.fromEntries(ORGANS.map((o) => [o, makeTissueMaterial(LOOKS[o], false)])) as unknown as Record<Organ, THREE.MeshPhysicalMaterial>;
    cuttable(organs.muscles, cut.current);
    const skin = {
      glass: glassSkin(),
      soft: new THREE.MeshPhysicalMaterial({ color: '#b9765a', roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffd2c0'), transparent: true, opacity: 0.45, depthWrite: false }),
      solid: new THREE.MeshPhysicalMaterial({ color: '#b27258', roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffd2c0'), clearcoat: 0.15, clearcoatRoughness: 0.5 }),
    };
    const spots = Object.fromEntries(PLACES.map((p) => [p.id, nearest(shapes[p.on]!, p.near)]));
    return { shapes, organs, skin, spots };
  }, [gltf]);
  useEffect(() => () => { [...Object.values(model.organs), ...Object.values(model.skin)].forEach((m) => m.dispose()); }, [model]);

  const shown = view(kind, place?.id ?? null);
  useEffect(() => {
    for (const organ of ORGANS) {
      const material = model.organs[organ], opacity = shown.organs[organ], clear = opacity < 0.99;
      if (material.transparent !== clear) { material.transparent = clear; material.needsUpdate = true; }
      material.opacity = opacity;
      material.depthWrite = opacity > 0.5;
    }
    cut.current.value = shown.cut === 'half' ? 1 : shown.cut === 'window' ? 2 : 0;
    invalidate();
  }, [model, shown, invalidate]);

  // Where the camera wants to be: the whole figure, or close on the place being looked at.
  const goal = useMemo(() => {
    // Nervous tissue is only in the head of this model, so its overview is the upper body.
    const frame = place?.frame ?? (kind === 'nerve' ? { y: 1.4, tall: 0.78, wide: 0.5 } : { y: 0.87, tall: 1.82, wide: 0.74 });
    const target = new THREE.Vector3(0, frame.y, 0);
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(frame.tall / 2 / tan, frame.wide / 2 / (tan * (size.width / size.height))) * 1.05;
    const from = new THREE.Vector3(...(('from' in frame && frame.from) || ([0.06, 0.02, 1] as [number, number, number]))).normalize();
    return { target, position: target.clone().addScaledVector(from, distance) };
  }, [kind, place, camera, size.width, size.height]);
  const moving = useRef(true);
  const first = useRef(true);
  useEffect(() => { moving.current = true; invalidate(); }, [goal, controls, invalidate]);

  const last = useRef('');
  useFrame((state, dt) => {
    if (moving.current && controls) {
      const k = first.current ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.05));
      camera.position.lerp(goal.position, k);
      controls.target.lerp(goal.target, k);
      controls.update();
      first.current = false;
      moving.current = camera.position.distanceTo(goal.position) > 0.002;
      state.invalidate();
    }
    let found: Found | null = null;
    if (place) {
      const v = model.spots[place.id]!.clone().project(state.camera);
      found = { x: Math.round(((v.x + 1) / 2) * state.size.width), y: Math.round(((1 - v.y) / 2) * state.size.height) };
    }
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
    gl.domElement.dataset.view = `${kind ?? 'all'}/${place?.id ?? '-'}`;
    gl.domElement.dataset.still = String(!moving.current);
  });

  const badges = PLACES.filter((p) => p.kind === kind);
  return (
    <group>
      {ORGANS.map((organ) => <mesh key={organ} geometry={model.shapes[organ]} material={model.organs[organ]} visible={shown.organs[organ] > 0} renderOrder={shown.organs[organ] < 0.99 ? 3 : 1} />)}
      <mesh geometry={model.shapes.skin} material={model.skin[shown.skin]} renderOrder={6} />
      {badges.map((p, i) => (place ? p.id === place.id && !(circle && p.photo) : true) && (
        <Badge key={p.id} at={model.spots[p.id]!.toArray()} n={i + 1} on={place?.id === p.id} onClick={() => onChoose(p.id)} />
      ))}
    </group>
  );
}

export function BodyStage(props: BodyProps) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const photo = props.place?.photo;
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through human body showing where each tissue is. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0.9, 4], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Body {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.3} maxDistance={8} />
      </Canvas>
      {props.circle && spot && photo && (
        <Lens area={area} name={photo.name} note="Real photo" spot={spot} photo={photo}
          scale={lensSize(area.w, area.h) / photo.span} ring={14} onClose={() => props.onCircle(false)} />
      )}
    </div>
  );
}
