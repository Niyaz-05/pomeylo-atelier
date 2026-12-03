/**
 * The reflex arc on real anatomy data: a see-through upper body, the bones, nerves and biceps of the arms,
 * spinal cord and brain, and a candle under the left finger. The elbow is bent by moving the points of the
 * real shapes, and the message is shown as a bright bead running along the drawn paths.
 */
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import type { TissueLook } from '../../src/engine/three/tissue';
import { ARC } from './content';
import { Flesh } from './flesh';
import { bend, PULLED, REACH, share, TIP, type V } from './pose';
import type { Cut, Signal } from './reflex';
import { taper } from './taper';

const URL = '/models/arm.glb';
const v = (p: V) => new THREE.Vector3(...p);

/* The drawn paths, before bending. */
const SENSORY: V[] = [TIP, [0.27, 0.79, 0.085], [0.252, 0.86, 0.062], [0.238, 0.95, 0.024], [0.222, 1.04, -0.005], [0.204, 1.12, -0.016], [0.192, 1.21, -0.04], [0.172, 1.31, -0.036], [0.13, 1.39, -0.035], [0.07, 1.435, -0.042], [0.025, 1.455, -0.056], [0.003, 1.458, -0.046]];
const MOTOR: V[] = [[0.003, 1.47, -0.03], [0.03, 1.47, -0.022], [0.078, 1.44, -0.018], [0.128, 1.402, -0.012], [0.164, 1.33, -0.004], [0.176, 1.265, 0.001]];
const UP: V[] = [[0.003, 1.466, -0.036], [0.002, 1.5, -0.034], [0.002, 1.55, -0.037], [0.004, 1.59, -0.034], [0.012, 1.63, -0.025], [0.025, 1.68, -0.015]];

export const SCALE = 8;
const CENTRE: V = [0.09, 1.19, 0.02];
const world = ([x, y, z]: V): V => [(x - CENTRE[0]) * SCALE, (y - CENTRE[1]) * SCALE, (z - CENTRE[2]) * SCALE];
/** Where each part's number floats, in model units. */
const anchors = (angle: number): Record<string, V> => ({
  receptor: world(bend(TIP, angle)),
  sensory: world(bend([0.238, 0.95, 0.03], angle)),
  cord: world([0, 1.36, -0.05]),
  motor: world([0.1, 1.425, -0.01]),
  muscle: world([0.19, 1.23, 0.01]),
  up: world([0.004, 1.6, -0.02]),
});

const LOOK = {
  skin: { color: '#d8a48c', roughness: 0.6, clearcoat: 0.15, rim: 0.7, rimColor: '#ffd9c8', mottle: 0.1 },
  bone: { color: '#e6dbc0', roughness: 0.55, clearcoat: 0.25, rim: 0.15 },
  cord: { color: '#f0cf6a', roughness: 0.4, clearcoat: 0.6, rim: 0.3 },
  nerve: { color: '#e8cf74', roughness: 0.45, clearcoat: 0.45, rim: 0.2 },
  brain: { color: '#d99a98', roughness: 0.45, clearcoat: 0.5, rim: 0.3, rimColor: '#ffc8c8' },
  felt: { color: '#e277c8', roughness: 0.4, clearcoat: 0.6, rim: 0.7, rimColor: '#ffd0ff' },
  muscle: { color: '#a63d38', roughness: 0.4, clearcoat: 0.55, sheen: 0.3, sheenColor: '#ff9d8a', rim: 0.25, mottle: 0.5, mottleTint: '#7a4040' },
  working: { color: '#e0463a', roughness: 0.4, clearcoat: 0.6, rim: 0.6, rimColor: '#ffc0a0' },
  sensory: { color: '#2f8fe0', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  motor: { color: '#e8721f', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  up: { color: '#9a58d8', roughness: 0.35, clearcoat: 0.7, rim: 0.35 },
  wax: { color: '#efe3c8', roughness: 0.4, clearcoat: 0.5, rim: 0.3 },
  dish: { color: '#8a7350', roughness: 0.25, clearcoat: 0.8, rim: 0.3 },
  wick: { color: '#2a1c14', roughness: 0.9 },
} satisfies Record<string, TissueLook>;

/** A copy of a shape that bends with the elbow, bulging the muscle as it shortens. */
function useBent(source: THREE.BufferGeometry, angle: number, bulge = 0) {
  const shape = useMemo(() => source.clone(), [source]);
  useLayoutEffect(() => {
    const from = source.getAttribute('position'), n0 = source.getAttribute('normal');
    const to = shape.getAttribute('position'), n1 = shape.getAttribute('normal');
    const swell = bulge * (angle - REACH) / (PULLED - REACH);
    for (let i = 0; i < from.count; i++) {
      const x = from.getX(i), y = from.getY(i), z = from.getZ(i);
      let p = bend([x, y, z], angle);
      if (swell) {
        const k = swell * Math.exp(-(((y - 1.25) / 0.06) ** 2));
        p = [p[0] + n0.getX(i) * k, p[1] + n0.getY(i) * k, p[2] + n0.getZ(i) * k];
      }
      to.setXYZ(i, ...p);
      const a = angle * share(x, y), c = Math.cos(a), s = Math.sin(a), ny = n0.getY(i), nz = n0.getZ(i);
      n1.setXYZ(i, n0.getX(i), ny * c + nz * s, -ny * s + nz * c);
    }
    to.needsUpdate = true; n1.needsUpdate = true;
    shape.computeBoundingSphere(); shape.computeBoundingBox();
  }, [source, shape, angle, bulge]);
  useEffect(() => () => shape.dispose(), [shape]);
  return shape;
}

const curve = (path: V[], angle: number) => new THREE.CatmullRomCurve3(path.map((p) => v(bend(p, angle))));

function Path({ t, id, path, angle, look }: { t: Tools; id: string; path: V[]; angle: number; look: TissueLook }) {
  const shape = useMemo(() => taper(path.map((p) => v(bend(p, angle))), () => 0.0034, 120, 10), [path, angle]);
  useEffect(() => () => shape.dispose(), [shape]);
  return <Flesh t={t} id={id} shape={shape} look={look} />;
}

const ball = new THREE.SphereGeometry(1, 24, 18);
/** A bright bead with a soft halo: the message. */
function Bead({ at, colour }: { at: THREE.Vector3; colour: string }) {
  return (
    <group position={at}>
      <mesh geometry={ball} scale={0.009} raycast={() => null} renderOrder={9}><meshBasicMaterial color="#ffffff" toneMapped={false} transparent depthTest={false} /></mesh>
      <mesh geometry={ball} scale={0.02} raycast={() => null} renderOrder={8}><meshBasicMaterial color={colour} transparent opacity={0.65} depthTest={false} toneMapped={false} /></mesh>
    </group>
  );
}

/** A soft round glow drawn once, used for the flame. */
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  f.addColorStop(0, 'rgba(255,255,230,1)'); f.addColorStop(0.25, 'rgba(255,205,80,0.95)'); f.addColorStop(0.6, 'rgba(255,110,20,0.35)'); f.addColorStop(1, 'rgba(255,90,0,0)');
  g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Candle({ t }: { t: Tools }) {
  const [x, y, z] = bend(TIP, REACH);
  const top = y - 0.055;
  const flame = useMemo(glowTexture, []);
  const shapes = useMemo(() => {
    const wax = new THREE.CylinderGeometry(0.017, 0.018, 0.09, 40); wax.translate(x, top - 0.045, z);
    const dish = new THREE.CylinderGeometry(0.042, 0.035, 0.008, 48); dish.translate(x, top - 0.094, z);
    const wick = new THREE.CylinderGeometry(0.0013, 0.0013, 0.012, 8); wick.translate(x, top + 0.005, z);
    return { wax, dish, wick };
  }, [x, top, z]);
  return (
    <group>
      <Flesh t={t} shape={shapes.wax} look={LOOK.wax} />
      <Flesh t={t} shape={shapes.dish} look={LOOK.dish} />
      <Flesh t={t} shape={shapes.wick} look={LOOK.wick} />
      {([[0.036, 0.085, 0.033], [0.017, 0.046, 0.025]] as const).map(([w, h, up]) => (
        <sprite key={w} position={[x, top + up, z]} scale={[w, h, 1]} raycast={() => null} renderOrder={6}>
          <spriteMaterial map={flame} transparent depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}

export interface Running { signal: Signal; cut: Cut }

function Body({ t, angle, running }: { t: Tools; angle: number; running?: Running }) {
  const { nodes } = useGLTF(URL, false, false) as unknown as { nodes: Record<string, THREE.Mesh> };
  const g = (name: string) => nodes[name]!.geometry;
  const skin = useBent(g('skin'), angle);
  const bones = useBent(g('bones'), angle);
  const nerves = useBent(g('nerves'), angle);
  const biceps = useBent(g('biceps'), angle, 0.007);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [angle, running, invalidate]);
  useFrame((s) => { s.gl.domElement.dataset.angle = angle.toFixed(2); });
  const s = running?.signal;
  const cutPath = running?.cut === 'sensory' ? SENSORY : running?.cut === 'motor' ? MOTOR : running?.cut === 'up' ? UP : null;
  const at = (path: V[], u: number) => curve(path, angle).getPointAt(u);
  return (
    <group position={[-CENTRE[0] * SCALE, -CENTRE[1] * SCALE, -CENTRE[2] * SCALE]} scale={SCALE}>
      <Flesh t={t} shape={g('skull')} look={LOOK.bone} opacity={0.14} order={1} />
      <Flesh t={t} shape={g('backbone')} look={LOOK.bone} opacity={0.34} order={1} />
      <Flesh t={t} shape={bones} look={LOOK.bone} opacity={0.5} order={1} />
      <Flesh t={t} id="up" shape={g('brain')} look={s?.felt ? LOOK.felt : LOOK.brain} opacity={0.85} />
      <Flesh t={t} id="cord" shape={g('spinal-cord')} look={LOOK.cord} />
      <Flesh t={t} shape={nerves} look={LOOK.nerve} opacity={0.45} order={1} />
      <Flesh t={t} id="muscle" shape={biceps} look={s && s.motor >= 1 ? LOOK.working : LOOK.muscle} />
      <Path t={t} id="sensory" path={SENSORY} angle={angle} look={LOOK.sensory} />
      <Path t={t} id="motor" path={MOTOR} angle={angle} look={LOOK.motor} />
      <Path t={t} id="up" path={UP} angle={angle} look={LOOK.up} />
      <mesh geometry={ball} position={bend(TIP, angle)} scale={0.008} {...t.pick('receptor')}>
        <meshStandardMaterial color="#3aa0e8" emissive="#1c6fb0" emissiveIntensity={t.chosen === 'receptor' ? 1.4 : 0.6} />
      </mesh>
      <Candle t={t} />
      {s && s.sensory > 0 && s.sensory < 1 && <Bead at={at(SENSORY, s.sensory)} colour="#4fb8ff" />}
      {s && s.motor > 0 && s.motor < 1 && <Bead at={at(MOTOR, s.motor)} colour="#ffa040" />}
      {s && s.up > 0 && s.up < 1 && <Bead at={at(UP, s.up)} colour="#c78bff" />}
      {cutPath && (
        <group position={at(cutPath, 0.55)}>
          {[0.8, -0.8].map((r) => (
            <mesh key={r} rotation={[0, 0.7, r]} raycast={() => null} renderOrder={10}>
              <boxGeometry args={[0.05, 0.009, 0.009]} />
              <meshBasicMaterial color="#ff2a1f" depthTest={false} transparent toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
      <Flesh t={t} shape={skin} look={LOOK.skin} opacity={0.2} order={3} />
    </group>
  );
}

export function Arm3D({ angle, running, chosen, onChoose, numbered = true, from = [0.62, 0.08, 0.85] }: { angle: number; running?: Running; chosen: string | null; onChoose: (id: string | null) => void; numbered?: boolean; from?: V }) {
  return (
    <CodeStage studio parts={numbered ? ARC : []} anchors={anchors(angle)} chosen={chosen} onChoose={onChoose} from={from} radius={4.4}
      label="A see-through model of a person holding a finger over a candle, with the nerve path of the reflex.">
      {(t) => <Body t={t} angle={angle} running={running} />}
    </CodeStage>
  );
}
