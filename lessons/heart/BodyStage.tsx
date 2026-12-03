/**
 * A see-through human body with its real heart, lungs, arteries and veins (public/models/body.glb).
 * Light moves along the vessels the way the blood goes: out along arteries, back along veins.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import { squeeze, type Focus } from './pump';

export type Look = 'whole' | 'heart';
const RICH = '#d8342c', POOR = '#2c5fd6';
const CHAMBERS: Record<string, boolean> = { 'right-atrium': false, 'right-ventricle': false, 'left-atrium': true, 'left-ventricle': true };
/** Where the close-up circle of tiny vessels points: in the muscle of one thigh. */
const THIGH = new THREE.Vector3(0.1, 0.62, 0.05);

/** A vessel colour with bright pulses travelling away from (+1) or towards (-1) the heart. */
function flowMaterial(colour: string, direction: 1 | -1, heart: THREE.Vector3, time: { value: number }) {
  const material = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.42, metalness: 0.05, transparent: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uTime: time, uHeart: { value: heart }, uWay: { value: direction } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uHeart; varying float vFar;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFar = distance((modelMatrix * vec4(position, 1.0)).xyz, uHeart);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWay; varying float vFar;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat wave = pow(0.5 + 0.5 * cos((vFar * 9.0 - uWay * uTime) * 6.28318), 10.0);\ntotalEmissiveRadiance += (diffuseColor.rgb * 0.9 + vec3(0.35)) * wave * 0.8;');
  };
  material.customProgramCacheKey = () => 'blood-flow';
  return material;
}

/** Glass skin: clear where seen face on, visible at the edges of the figure. */
const skinMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColour: { value: new THREE.Color('#a9684c') } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uColour; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, 0.07 + 0.62 * pow(edge, 2.2));\n#include <colorspace_fragment>\n}',
});

/**
 * A soft lung shape round each side of the airway tree: narrow at the top, wide and hollowed underneath
 * where it rests on the diaphragm. It shows where the lungs are; it is not a scanned lung surface.
 */
function lungShapes(airways: THREE.BufferGeometry, middle: number) {
  const p = airways.getAttribute('position');
  return [-1, 1].map((side) => {
    const box = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) if ((p.getX(i) - middle) * side > 0.022) box.expandByPoint(v.fromBufferAttribute(p, i));
    const centre = box.getCenter(new THREE.Vector3()), half = box.getSize(new THREE.Vector3()).multiplyScalar(0.56);
    const shape = new THREE.SphereGeometry(1, 48, 40), q = shape.getAttribute('position');
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      const narrow = 1 - 0.55 * Math.max(0, y + 0.15) ** 2;
      const base = y < -0.55 ? -0.55 - (y + 0.55) * 0.25 + 0.28 * (x * x + z * z) - 0.18 : y;
      // The side facing the heart is flatter.
      const inner = x * side < 0 ? 0.62 : 1;
      q.setXYZ(i, centre.x + x * half.x * narrow * inner, centre.y + base * half.y, centre.z + z * half.z * narrow);
    }
    shape.computeVertexNormals();
    return shape;
  });
}

interface Props { look: Look; focus: Focus | null; chamber: string | null; beats: number; playing: boolean; circle: boolean; onCloseCircle: () => void }
interface Found { x: number; y: number }

function Body({ look, focus, chamber, beats, playing, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const gltf = useLoader(GLTFLoader, '/models/body.glb');
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const time = useRef({ value: 0 });
  const clock = useRef(0);
  const heart = useRef<THREE.Group>(null);

  const model = useMemo(() => {
    const shapes: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
      shapes[o.name] = o.geometry;
    });
    const wall = shapes['heart-wall']!;
    wall.computeBoundingBox();
    const centre = wall.boundingBox!.getCenter(new THREE.Vector3());
    const flow = (colour: string, way: 1 | -1) => flowMaterial(colour, way, centre, time.current);
    const solid = (colour: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5, ...extra });
    const materials: Record<string, THREE.Material> = {
      skin: skinMaterial(),
      arteries: flow(RICH, 1), veins: flow(POOR, -1), 'pulmonary-arteries': flow(POOR, 1), 'pulmonary-veins': flow(RICH, -1),
      airways: solid('#d98f86', { transparent: true }),
      lungs: solid('#d9716c', { transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.35 }),
      kidneys: solid('#8a3d33', { roughness: 0.35 }),
      'heart-wall': solid('#a23c34', { transparent: true, roughness: 0.34 }),
    };
    for (const [name, rich] of Object.entries(CHAMBERS)) materials[name] = solid(rich ? RICH : POOR, { roughness: 0.3, transparent: true });
    materials.kidneys!.transparent = true;
    return { shapes, centre, materials, lungs: lungShapes(shapes.airways!, centre.x - 0.02) };
  }, [gltf]);
  useEffect(() => () => { Object.values(model.materials).forEach((m) => m.dispose()); model.lungs.forEach((g) => g.dispose()); }, [model]);

  // What stands out at this step.
  useEffect(() => {
    const m = model.materials as Record<string, THREE.MeshStandardMaterial>;
    const fade = (name: string, opacity: number) => { m[name]!.opacity = opacity; m[name]!.depthWrite = opacity > 0.9; };
    const inside = look === 'heart';
    const systemic = focus === 'lungs' ? 0.14 : inside ? 0.07 : 1;
    fade('arteries', systemic); fade('veins', systemic);
    const lesser = focus === 'body' ? 0.14 : inside ? 0.3 : 1;
    fade('pulmonary-arteries', lesser); fade('pulmonary-veins', lesser);
    fade('airways', focus === 'lungs' ? 0.9 : inside ? 0 : focus === 'body' ? 0.08 : 0.55);
    fade('kidneys', inside ? 0 : 1);
    m.lungs!.opacity = focus === 'lungs' ? 0.55 : inside ? 0 : focus === 'body' ? 0.06 : 0.3;
    fade('heart-wall', inside ? 0.16 : 1);
    // The chamber being talked about stays solid and bright; the others step back.
    for (const [name, rich] of Object.entries(CHAMBERS)) {
      const on = chamber === name;
      fade(name, !chamber || on ? 1 : 0.22);
      m[name]!.emissive.set(on ? (rich ? RICH : POOR) : '#000000'); m[name]!.emissiveIntensity = on ? 0.75 : 0;
    }
    invalidate();
  }, [model, look, focus, chamber, invalidate]);

  // Where the camera wants to be: the whole figure, the chest, or close on the heart.
  const goal = useMemo(() => {
    const target = look === 'heart' ? model.centre.clone() : focus === 'lungs' ? model.centre.clone().add(new THREE.Vector3(0, 0.03, 0)) : new THREE.Vector3(0, 0.87, 0);
    const [tall, wide] = look === 'heart' ? [0.2, 0.22] : focus === 'lungs' ? [0.42, 0.42] : [1.82, 0.78];
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(tall / 2 / tan, wide / 2 / (tan * (size.width / size.height))) * 1.06;
    return { target, position: target.clone().add(new THREE.Vector3(0.06, 0.02, 1).normalize().multiplyScalar(distance)) };
  }, [model, look, focus, camera, size.width, size.height]);
  const moving = useRef(true);
  const first = useRef(true);
  useEffect(() => { moving.current = true; invalidate(); }, [goal, controls, invalidate]);

  const last = useRef('');
  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    if (playing) clock.current += step * beats;
    time.current.value = clock.current;
    const beat = squeeze(clock.current);
    if (heart.current) heart.current.scale.setScalar(1 - 0.035 * beat.atria - 0.06 * beat.ventricles);
    if (moving.current && controls) {
      const k = first.current ? 1 : 1 - Math.exp(-5 * step);
      camera.position.lerp(goal.position, k);
      controls.target.lerp(goal.target, k);
      controls.update();
      first.current = false;
      moving.current = camera.position.distanceTo(goal.position) > 0.002;
      state.invalidate();
    }
    const v = THIGH.clone().project(state.camera);
    const found = look === 'whole' && !focus || focus === 'body' ? { x: Math.round(((v.x + 1) / 2) * state.size.width), y: Math.round(((1 - v.y) / 2) * state.size.height) } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
    gl.domElement.dataset.beat = clock.current.toFixed(2);
    gl.domElement.dataset.view = `${look}/${focus ?? 'all'}/${chamber ?? '-'}`;
  });

  const mesh = (name: string, order = 0) => <mesh geometry={model.shapes[name]} material={model.materials[name]} renderOrder={order} />;
  const c = model.centre;
  return (
    <group>
      {mesh('arteries', 1)}{mesh('veins', 1)}{mesh('pulmonary-arteries', 1)}{mesh('pulmonary-veins', 1)}{mesh('kidneys')}{mesh('airways', 2)}
      {model.lungs.map((g, i) => <mesh key={i} geometry={g} material={model.materials.lungs} renderOrder={3} />)}
      {/* The heart shrinks about its own middle with each beat. */}
      <group ref={heart} position={c}>
        <group position={c.clone().negate()}>
          {Object.keys(CHAMBERS).map((name) => <group key={name}>{mesh(name)}</group>)}
          {mesh('heart-wall', 4)}
        </group>
      </group>
      {look !== 'heart' && mesh('skin', 6)}
    </group>
  );
}

export function BodyStage(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  return (
    <div ref={box} className="stage3d" data-look="paper" role="img" aria-label="A see-through human body with heart, lungs, arteries and veins. Drag to turn it.">
      <Canvas frameloop={props.playing ? 'always' : 'demand'} dpr={[1, 2]} camera={{ position: [0, 0.9, 4], fov: 28, near: 0.02 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={['#fff6ee', '#7a5648', 1.5]} />
        <directionalLight position={[2, 3, 4]} intensity={1.8} color="#fff2e4" />
        <directionalLight position={[-3, 1, -2]} intensity={0.9} color="#e8eeff" />
        <Suspense fallback={null}>
          <Body {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.3} maxDistance={8} />
      </Canvas>
      {props.circle && spot && (
        <Lens area={area} name="Tiny vessels" note="Real photo" spot={spot} photo={{ image: '/img/vessels.webp', size: [1920, 1313], at: [960, 660] }}
          scale={lensSize(area.w, area.h) / 1500} ring={14} onClose={props.onCloseCircle} />
      )}
    </div>
  );
}
