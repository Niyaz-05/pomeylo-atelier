import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { LEAF_SIDES } from '../content';
import { Lens, lensSize } from '../../../src/engine/ui/Lens';
import { useSize } from '../../../src/engine/ui/parts';
import { Badge } from '../../../src/engine/three/Badge';

const H = 4, W = (H * LEAF_SIDES.top.size[0]) / LEAF_SIDES.top.size[1];

/** The surface of the leaf: folded along the midrib, drooping at the tip, with a gently uneven blade. */
export function surface(x: number, y: number): number {
  const u = x / (W / 2), v = y / H + 0.5;
  return 0.34 * Math.abs(u) ** 1.35 - 0.55 * (v - 0.45) ** 2 + 0.05 * Math.sin(v * 17 + u * 2) * Math.abs(u) + 0.035 * Math.sin(u * 7) * v;
}
/** Where a point of one side's photograph lies on the leaf. Seen from below, left and right swap. */
const onLeaf = (side: 'top' | 'under', px: number, py: number): [number, number, number] => {
  const [w, h] = LEAF_SIDES[side].size;
  const x = (px / w - 0.5) * W * (side === 'top' ? 1 : -1), y = (0.5 - py / h) * H;
  return [x, y, surface(x, y)];
};

function geometry(mirrored: boolean) {
  const g = new THREE.PlaneGeometry(W, H, 90, 120);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, surface(p.getX(i), p.getY(i)));
  if (mirrored) { const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
  g.computeVertexNormals();
  return g;
}

/**
 * How the same photograph looks with a lamp behind it: the thin blade lets yellow-green light through,
 * and the veins (the places lighter than their surroundings) are picked out brightly.
 */
function throughLight(photo: HTMLImageElement) {
  const draw = (blur: number) => {
    const c = document.createElement('canvas');
    c.width = photo.width; c.height = photo.height;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    if (blur) g.filter = `blur(${blur}px)`;
    g.drawImage(photo, 0, 0);
    return { c, g, data: g.getImageData(0, 0, c.width, c.height) };
  };
  const sharp = draw(0), soft = draw(5);
  const a = sharp.data.data, b = soft.data.data;
  const lum = (d: Uint8ClampedArray, i: number) => 0.3 * d[i]! + 0.6 * d[i + 1]! + 0.1 * d[i + 2]!;
  let sum = 0, count = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3]! > 200) { sum += lum(a, i); count++; }
  const usual = sum / (count || 1);
  for (let i = 0; i < a.length; i += 4) {
    const l = lum(a, i);
    const vein = Math.min(1, Math.max(0, (l - lum(b, i) - 1) / 14));
    const shade = Math.min(1.3, 0.35 + 0.65 * (l / usual));
    a[i] = 105 * shade + 175 * vein;
    a[i + 1] = 175 * shade + 120 * vein;
    a[i + 2] = 8 * shade + 50 * vein;
  }
  sharp.g.putImageData(sharp.data, 0, 0);
  const t = new THREE.CanvasTexture(sharp.c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const PHOTOS = [LEAF_SIDES.top.image, LEAF_SIDES.under.image];

function Leaf({ backlit, flipped, chosen, onChoose, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const last = useRef('');
  const photos = useLoader(THREE.TextureLoader, PHOTOS) as THREE.Texture[];
  const aniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy());
  const invalidate = useThree((s) => s.invalidate);
  const { camera, size } = useThree();
  const glows = useMemo(() => photos.map((t) => throughLight(t.image as HTMLImageElement)), [photos]);
  useEffect(() => () => glows.forEach((t) => t.dispose()), [glows]);
  useEffect(() => {
    for (const t of photos) t.colorSpace = THREE.SRGBColorSpace;
    for (const t of [...photos, ...glows]) { t.anisotropy = aniso; t.needsUpdate = true; }
    invalidate();
  }, [photos, glows, aniso, invalidate]);
  // The whole leaf fits the screen, tall or wide.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max((H * 0.62) / tan, (W * 0.6) / (tan * (size.width / size.height)));
    c.position.setLength(distance);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  const shapes = useMemo(() => [geometry(false), geometry(true)], []);
  const group = useRef<THREE.Group>(null);
  const side = flipped ? 'under' : 'top';
  const labels = LEAF_SIDES[side].labels;
  useEffect(() => invalidate(), [flipped, backlit, chosen, invalidate]);
  useFrame((state, dt) => {
    const g = group.current!;
    const want = flipped ? Math.PI : 0;
    if (Math.abs(g.rotation.y - want) > 0.002) { g.rotation.y = THREE.MathUtils.damp(g.rotation.y, want, 6, Math.min(dt, 0.05)); state.invalidate(); }
    g.updateWorldMatrix(true, true);
    // Where each number is on screen, noted on the canvas so tests can tap it.
    const v = new THREE.Vector3();
    state.gl.domElement.dataset.spots = JSON.stringify(labels.map((l) => {
      v.set(...onLeaf(side, ...l.at)).applyMatrix4(g.matrixWorld).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    }));
    state.gl.domElement.dataset.turned = g.rotation.y.toFixed(2);
    // Where the chosen part is now, and how large the leaf is drawn, for the close-up circle.
    const part = labels.find((l) => l.id === chosen);
    let found: Found | null = null;
    if (part) {
      const c = state.camera as THREE.PerspectiveCamera;
      v.set(...onLeaf(side, ...part.at)).applyMatrix4(g.matrixWorld);
      const perUnit = state.size.height / (2 * Math.tan((c.fov * Math.PI) / 360) * c.position.distanceTo(v));
      v.project(c);
      found = { x: Math.round(((v.x + 1) / 2) * state.size.width), y: Math.round(((1 - v.y) / 2) * state.size.height), shownAt: Math.round(((perUnit * H) / LEAF_SIDES[side].size[1]) * 1000) / 1000 };
    }
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  return (
    <group ref={group}>
      {[0, 1].map((i) => (
        <mesh key={i} geometry={shapes[i]} castShadow>
          <meshPhysicalMaterial map={photos[i]} alphaTest={0.5} side={i ? THREE.BackSide : THREE.FrontSide}
            roughness={backlit ? 1 : i ? 0.9 : 0.62} clearcoat={backlit || i ? 0 : 0.18} clearcoatRoughness={0.45}
            color={backlit ? '#10160a' : '#ffffff'} emissive={backlit ? '#ffffff' : '#000000'} emissiveMap={glows[i]} envMapIntensity={backlit ? 0.15 : 0.8} />
        </mesh>
      ))}
      {labels.map((l, i) => <Badge key={l.id} at={onLeaf(side, ...l.at)} n={i + 1} on={chosen === l.id} onClick={() => onChoose(l.id)} />)}
    </group>
  );
}

interface Props { backlit: boolean; flipped: boolean; chosen: string | null; onChoose: (id: string | null) => void }
interface Found { x: number; y: number; shownAt: number }

export function Leaf3D(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const side = LEAF_SIDES[props.flipped ? 'under' : 'top'];
  const part = side.labels.find((l) => l.id === props.chosen);
  const closeUp = spot ? spot.shownAt * 3 : 1;
  return (
    <div ref={box} className="stage3d" data-lit={props.backlit} role="img" aria-label="A real leaf in 3D. Drag to tilt it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0.6, 0.3, 7], fov: 36 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={props.backlit ? 0.15 : 0.9} />
        <directionalLight position={[3, 4, 5]} intensity={props.backlit ? 0.2 : 2} color="#fff4e0" />
        {/* The lamp behind lights the underside once the leaf is turned over. */}
        <directionalLight position={[-3, 2, 5]} intensity={props.backlit ? 0 : 0.8} color="#cfe4ff" />
        {/* A small studio made in code, so the wet shine has something to reflect without downloading anything. */}
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={1.6} position={[0, 4, 3]} scale={[6, 3, 1]} />
          <Lightformer intensity={0.8} position={[-5, 0, 2]} scale={[3, 5, 1]} color="#d8e8ff" />
          <Lightformer intensity={0.5} position={[5, -2, 1]} scale={[3, 3, 1]} color="#ffe9c4" />
        </Environment>
        <Suspense fallback={null}>
          <Leaf {...props} onSpot={setSpot} />
          {!props.backlit && <ContactShadows position={[0, -2.35, 0]} opacity={0.55} scale={7} blur={2.6} far={3} frames={1} />}
        </Suspense>
        {/* Tilting only: the other side is reached with the button, so the numbers always match what is seen. */}
        <OrbitControls enablePan={false} minDistance={2.5} maxDistance={16} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} minPolarAngle={0.9} maxPolarAngle={2.2} />
      </Canvas>
      {part && spot && (
        <Lens area={area} name={part.name} spot={spot} photo={{ image: side.image, size: side.size, at: part.at }} scale={closeUp}
          ring={Math.max(24, lensSize(area.w, area.h) / 6)} onClose={() => props.onChoose(null)} />
      )}
    </div>
  );
}
