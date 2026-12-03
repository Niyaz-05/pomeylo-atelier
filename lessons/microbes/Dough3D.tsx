/**
 * A glass bowl of dough, rendered: the dough swells and the gas pockets against the glass grow as
 * `gas` goes from 0 to 1. A yellow ring on the glass marks where the dough started.
 */
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Lighting } from '../../src/engine/three/Lighting';
import { dice, noise, sheet } from '../../src/engine/three/organic';

const HIGH = 2.1;
/** Radius of the inside of the bowl at height `y`. */
const bowl = (y: number) => 0.75 + 1.15 * Math.max(0, y / HIGH) ** 0.45;
export const START = 0.72;
const level = (gas: number) => START + gas * 1.12;
const dome = (gas: number) => 0.06 + gas * 0.62;

/** Flour-speckled colour (or, for bumps, grey) painted once on a canvas. */
function speckle(base: string, spots: string[], seed: number) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d')!, d = dice(seed);
  g.fillStyle = base; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = spots[i % spots.length]!;
    g.globalAlpha = 0.12 + d() * 0.35;
    g.beginPath(); g.ellipse(d() * c.width, d() * c.height, 0.8 + d() * d() * 7, 0.8 + d() * d() * 4, d() * 3, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function doughShape(gas: number) {
  const top = level(gas), up = dome(gas);
  const g = sheet((u, v) => {
    const a = u * Math.PI * 2;
    let r: number, y: number;
    if (v < 0.12) { y = 0.02; r = (v / 0.12) * bowl(0.02) * 0.965; }
    else if (v < 0.56) { y = 0.02 + ((v - 0.12) / 0.44) * (top - 0.02); r = bowl(y) * 0.965; }
    else { const s = (v - 0.56) / 0.44; r = bowl(top) * 0.965 * Math.cos((s * Math.PI) / 2) ** 0.7; y = top + up * Math.sin((s * Math.PI) / 2); }
    // Lumps, only where the dough is free of the glass.
    const free = Math.max(0, Math.min(1, (v - 0.54) / 0.12));
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    y += free * (noise(x * 1.6, z * 1.6, 2) * 0.09 + noise(x * 5, z * 5, 7) * 0.025) * Math.min(1, r * 2);
    return new THREE.Vector3(x, y, z);
  }, 120, 90);
  g.computeVertexNormals();
  return g;
}

/** Gas pockets seen through the glass. Each has its place as a share of the dough's height. */
const POCKETS = (() => { const d = dice(61); return Array.from({ length: 150 }, () => ({ a: d() * Math.PI * 2, h: 0.08 + d() * 0.86, size: 0.018 + d() * d() * 0.085, from: d() * 0.6 })); })();

function Contents({ gas }: { gas: number }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera, half = (c.fov * Math.PI) / 360;
    const narrow = Math.min(half, Math.atan(Math.tan(half) * (size.width / size.height)));
    c.position.set(0, 0.42, 1).normalize().multiplyScalar(2.15 / Math.sin(narrow)).add(new THREE.Vector3(0, 1.18, 0));
    c.lookAt(0, 1.18, 0);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  useEffect(() => invalidate(), [gas, invalidate]);

  const shape = useMemo(() => doughShape(gas), [gas]);
  useEffect(() => () => shape.dispose(), [shape]);
  const made = useMemo(() => {
    const map = speckle('#dfc48f', ['#fff1cd', '#b8935a', '#f4dfb0', '#9c7a48'], 3);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumps = speckle('#808080', ['#ffffff', '#202020', '#b0b0b0'], 3);
    const dough = new THREE.MeshPhysicalMaterial({ map, bumpMap: bumps, bumpScale: 1.6, roughness: 0.72, sheen: 0.4, sheenColor: new THREE.Color('#fff0d0'), clearcoat: 0.12, clearcoatRoughness: 0.5, side: THREE.DoubleSide });
    const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe6ea', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 2.4 });
    const rim = new THREE.MeshPhysicalMaterial({ color: '#d9f0f2', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 2.4 });
    const pocket = new THREE.MeshStandardMaterial({ color: '#a98851', roughness: 0.35 });
    const outline = [new THREE.Vector2(0, -0.1), new THREE.Vector2(0.62, -0.1), new THREE.Vector2(0.74, -0.06), ...Array.from({ length: 30 }, (_, i) => { const y = (i / 29) * HIGH; return new THREE.Vector2(bowl(y) + 0.035, y); })];
    const wall = new THREE.LatheGeometry(outline, 96);
    const shadow = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d')!, grad = g.createRadialGradient(128, 128, 20, 128, 128, 126);
      grad.addColorStop(0, 'rgba(60,35,15,0.55)'); grad.addColorStop(1, 'rgba(60,35,15,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    })();
    return { dough, glass, rim, pocket, wall, shadow, textures: [map, bumps, shadow] };
  }, []);
  useEffect(() => () => { [made.dough, made.glass, made.rim, made.pocket, made.wall, ...made.textures].forEach((x) => x.dispose()); }, [made]);

  const pockets = useMemo(() => new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), made.pocket, POCKETS.length), [made]);
  useEffect(() => {
    const o = new THREE.Object3D();
    POCKETS.forEach((p, i) => {
      const y = p.h * level(gas) * 0.96, r = bowl(y) * 0.962;
      o.position.set(Math.cos(p.a) * r, y, Math.sin(p.a) * r);
      o.lookAt(Math.cos(p.a) * r * 2, y, Math.sin(p.a) * r * 2);
      // A few tiny ones are there from the start; the rest appear and swell as gas gathers.
      const k = p.from < 0.08 ? 0.35 + gas * 0.65 : Math.max(0, (gas - p.from * 0.7) / (1 - p.from * 0.7));
      const s = p.size * k;
      o.scale.set(s, s * 0.85, s * 0.2);
      o.updateMatrix(); pockets.setMatrixAt(i, o.matrix);
    });
    pockets.instanceMatrix.needsUpdate = true;
    pockets.computeBoundingSphere();
    invalidate();
  }, [pockets, gas, invalidate]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial map={made.shadow} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={shape} material={made.dough} />
      <primitive object={pockets} />
      <mesh position={[0, START, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[bowl(START) + 0.05, 0.018, 8, 100]} />
        <meshBasicMaterial color="#e2a200" toneMapped={false} />
      </mesh>
      <mesh geometry={made.wall} material={made.glass} renderOrder={4} />
      <mesh position={[0, HIGH, 0]} rotation={[Math.PI / 2, 0, 0]} material={made.rim} renderOrder={5}>
        <torusGeometry args={[bowl(HIGH) + 0.035, 0.045, 12, 100]} />
      </mesh>
    </group>
  );
}

export function Dough3D({ gas }: { gas: number }) {
  return (
    <div className="stage3d" data-look="paper" role="img" aria-label="A model of a glass bowl of dough. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 3, 6], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Contents gas={gas} />
        <OrbitControls enablePan={false} enableZoom={false} target={[0, 1.18, 0]} minPolarAngle={0.7} maxPolarAngle={1.62} />
      </Canvas>
    </div>
  );
}
