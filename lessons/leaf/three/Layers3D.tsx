import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Instance, Instances, OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LAYERS } from '../content';
import { Lens, lensSize } from '../../../src/engine/ui/Lens';
import { useSize } from '../../../src/engine/ui/parts';
import { Badge } from '../../../src/engine/three/Badge';

/* A model of a small block cut out of a leaf: 4.8 wide (x), 2.8 deep (z), layers stacked along y. */
const W = 4.8, D = 2.8;
type V = [number, number, number];

/** The height of the middle of each layer when the block is whole, and how far it moves when pulled apart. */
const SLOT = {
  cuticle: { y: 1.62, up: 1.7 },
  upper: { y: 1.37, up: 1.25 },
  palisade: { y: 0.6, up: 0.6 },
  spongy: { y: -0.66, up: -0.3 },
  lower: { y: -1.5, up: -1.15 },
} as const;

/** Repeatable "random" numbers, so the model looks the same every time. */
function dice(seed: number) {
  let s = seed;
  return () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
}

const STOMATA: [number, number][] = [[-1.35, 0.75], [1.25, -0.35]];
const VEIN_X = 0.95;

function epidermis(seed: number, holes: [number, number][]) {
  const r = dice(seed), cells: { at: V; size: V }[] = [];
  const nx = 8, nz = 5;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = -W / 2 + (i + 0.5) * (W / nx), z = -D / 2 + (j + 0.5) * (D / nz);
    if (holes.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 0.5)) continue;
    cells.push({ at: [x, (r() - 0.5) * 0.02, z], size: [(W / nx) * (0.93 + r() * 0.06), 0.3 + r() * 0.04, (D / nz) * (0.93 + r() * 0.06)] });
  }
  return cells;
}

function palisade() {
  const r = dice(7), cells: { at: V; height: number }[] = [];
  for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) {
    cells.push({ at: [-W / 2 + 0.2 + i * 0.367 + (r() - 0.5) * 0.03, (r() - 0.5) * 0.05, -D / 2 + 0.2 + j * 0.4 + (r() - 0.5) * 0.03], height: 0.92 + r() * 0.1 });
  }
  return cells;
}

function spongy() {
  const r = dice(23), cells: { at: V; size: V; turn: V }[] = [];
  for (let tries = 0; tries < 2500 && cells.length < 105; tries++) {
    const at: V = [-W / 2 + 0.25 + r() * (W - 0.5), -0.34 + r() * 0.68, -D / 2 + 0.22 + r() * (D - 0.44)];
    // Leave room for the vein, and for the air space above each stoma.
    if (Math.abs(at[0] - VEIN_X) < 0.5) continue;
    if (STOMATA.some(([x, z]) => at[1] < 0 && Math.hypot(at[0] - x, at[2] - z) < 0.45)) continue;
    if (cells.some((c) => Math.hypot(c.at[0] - at[0], c.at[1] - at[1], c.at[2] - at[2]) < 0.36)) continue;
    const s = 0.19 + r() * 0.07;
    cells.push({ at, size: [s * (0.85 + r() * 0.45), s * (0.8 + r() * 0.35), s * (0.85 + r() * 0.35)], turn: [r() * 3, r() * 3, r() * 3] });
  }
  return cells;
}

/** Chloroplasts: small green discs lying just proud of a cell's wall. */
function chloroplasts(seed: number, each: number, cells: { at: V; rx: number; ry: number; rz: number }[]) {
  const r = dice(seed), out: V[] = [];
  for (const c of cells) for (let k = 0; k < each; k++) {
    const a = r() * Math.PI * 2, h = r() * 1.6 - 0.8, q = Math.sqrt(1 - h * h * 0.5);
    out.push([c.at[0] + Math.cos(a) * c.rx * q, c.at[1] + h * c.ry, c.at[2] + Math.sin(a) * c.rz * q]);
  }
  return out;
}

/** A colour, faded when another part is the one being looked at. */
const tone = (colour: string, id: string, chosen: string | null) => (chosen && chosen !== id ? new THREE.Color(colour).lerp(new THREE.Color('#3b4d3c'), 0.5) : new THREE.Color(colour));
const glow = (id: string, chosen: string | null) => (chosen === id ? 0.22 : 0);

function Skin({ id, colour, seed, holes, chosen, onChoose }: { id: string; colour: string; seed: number; holes: [number, number][]; chosen: string | null; onChoose: (id: string) => void }) {
  const cells = useMemo(() => epidermis(seed, holes), [seed, holes]);
  const box = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.16), []);
  const c = tone(colour, id, chosen);
  return (
    <Instances limit={cells.length} geometry={box} onClick={(e) => { e.stopPropagation(); onChoose(id); }}>
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow(id, chosen)} roughness={0.45} />
      {cells.map((k, i) => <Instance key={i} position={k.at} scale={k.size} />)}
    </Instances>
  );
}

function Dots({ at, id, chosen, size = 0.045 }: { at: V[]; id: string; chosen: string | null; size?: number }) {
  const c = tone('#2f7d1f', id, chosen);
  return (
    <Instances limit={at.length}>
      <sphereGeometry args={[size, 8, 6]} />
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow(id, chosen)} roughness={0.55} />
      {at.map((p, i) => <Instance key={i} position={p} scale={[1, 0.7, 1]} />)}
    </Instances>
  );
}

/** Two bean-shaped guard cells with the pore between them. */
function Stoma({ at, chosen, onChoose }: { at: V; chosen: string | null; onChoose: (id: string) => void }) {
  const c = tone('#a9dc4f', 'stoma', chosen), dot = tone('#2f7d1f', 'stoma', chosen);
  return (
    <group position={at} scale={1.2} onClick={(e) => { e.stopPropagation(); onChoose('stoma'); }}>
      {[1, -1].map((side) => (
        <group key={side} position={[side * 0.075, 0.04, 0]} scale={[side * 0.78, 1, 1.18]}>
          <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.25, 0.125, 16, 32, Math.PI]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow('stoma', chosen)} roughness={0.4} />
          </mesh>
          {[-0.9, -0.3, 0.35, 0.95].map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.27, 0.115, Math.sin(a) * 0.25]} scale={[1, 0.6, 1]}>
              <sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color={dot} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} scale={[0.45, 1.4, 1]}>
        <circleGeometry args={[0.2, 24]} /><meshBasicMaterial color="#040805" />
      </mesh>
    </group>
  );
}

/** The cut ends of a vein's tubes, running front to back: xylem on the upper side, phloem below it. */
function Tubes({ id, colour, inside, at, radius, chosen, onChoose }: { id: string; colour: string; inside: string; at: [number, number][]; radius: number; chosen: string | null; onChoose: (id: string) => void }) {
  const c = tone(colour, id, chosen), core = tone(inside, id, chosen);
  const length = D + 0.5;
  return (
    <group onClick={(e) => { e.stopPropagation(); onChoose(id); }}>
      {at.map(([x, y]) => (
        <group key={`${x},${y}`} position={[VEIN_X + x, y, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh><cylinderGeometry args={[radius, radius, length, 24, 1, true]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow(id, chosen)} roughness={0.35} side={THREE.DoubleSide} /></mesh>
          {[1, -1].map((end) => (
            <group key={end} position={[0, (end * length) / 2, 0]} rotation={[(-end * Math.PI) / 2, 0, 0]}>
              <mesh><ringGeometry args={[radius * 0.62, radius, 24]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25} side={THREE.DoubleSide} /></mesh>
              <mesh position={[0, 0, -0.04]}><circleGeometry args={[radius * 0.62, 24]} /><meshBasicMaterial color={core} side={THREE.DoubleSide} /></mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/** A layer that glides between its place in the whole block and its place when pulled apart. */
function Layer({ slot, apart, children }: { slot: keyof typeof SLOT; apart: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const want = SLOT[slot].y + (apart ? SLOT[slot].up : 0);
  const [start] = useState(want);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [want, invalidate]);
  useFrame((state, dt) => {
    const g = group.current!;
    if (Math.abs(g.position.y - want) > 0.002) { g.position.y = THREE.MathUtils.damp(g.position.y, want, 6, Math.min(dt, 0.05)); state.invalidate(); }
  });
  return <group ref={group} position-y={start}>{children}</group>;
}

/** Where each number sits: on which layer, and where relative to its middle. */
const BADGES: Record<string, { slot: keyof typeof SLOT; at: V }> = {
  cuticle: { slot: 'cuticle', at: [-W / 2 + 0.2, 0.02, D / 2] },
  upper: { slot: 'upper', at: [W / 2 - 0.2, 0, D / 2 + 0.05] },
  palisade: { slot: 'palisade', at: [-W / 2 + 0.2, 0, D / 2 + 0.05] },
  spongy: { slot: 'spongy', at: [-W / 2 + 0.35, 0.05, D / 2 + 0.05] },
  xylem: { slot: 'spongy', at: [VEIN_X - 0.4, 0.34, D / 2 + 0.55] },
  phloem: { slot: 'spongy', at: [VEIN_X + 0.55, -0.36, D / 2 + 0.55] },
  lower: { slot: 'lower', at: [W / 2 - 0.2, 0, D / 2 + 0.05] },
  stoma: { slot: 'lower', at: [STOMATA[0]![0] - 0.55, 0.24, STOMATA[0]![1] + 0.3] },
};

interface Props { apart: boolean; chosen: string | null; onChoose: (id: string | null) => void }
interface Found { x: number; y: number }

function Model({ apart, chosen, onChoose, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const { camera, size, invalidate } = useThree();
  const tall = useMemo(palisade, []), loose = useMemo(spongy, []);
  const tallDots = useMemo(() => chloroplasts(11, 9, tall.map((c) => ({ at: c.at, rx: 0.165, ry: c.height / 2 - 0.06, rz: 0.165 }))), [tall]);
  const looseDots = useMemo(() => chloroplasts(31, 5, loose.map((c) => ({ at: c.at, rx: c.size[0], ry: c.size[1], rz: c.size[2] }))), [loose]);
  const badges = useRef<THREE.Group>(null);
  const last = useRef('');

  // The whole model fits the screen, tall or wide.
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const tan = Math.tan((c.fov * Math.PI) / 360);
    const tall = apart ? 8.2 : 5;
    c.position.setLength(Math.max((tall * 0.55) / tan, 3.6 / (tan * (size.width / size.height))) + 1);
    invalidate();
  }, [apart, camera, size.width, size.height, invalidate]);
  useEffect(() => invalidate(), [chosen, invalidate]);

  useFrame((state) => {
    const list = badges.current;
    if (!list) return;
    state.scene.updateMatrixWorld();
    const v = new THREE.Vector3();
    const spots = list.children.map((child) => {
      child.children[0]!.getWorldPosition(v).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    });
    state.gl.domElement.dataset.spots = JSON.stringify(spots);
    const at = spots[LAYERS.findIndex((l) => l.id === chosen)];
    const found = at ? { x: at[0]!, y: at[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  const pick = (id: string) => (e: { stopPropagation: () => void }) => { e.stopPropagation(); onChoose(id); };
  const wax = tone('#e9ffb0', 'cuticle', chosen);
  const tallColour = tone('#7cc63c', 'palisade', chosen), looseColour = tone('#9ed457', 'spongy', chosen);
  return (
    <group position-y={apart ? -0.25 : 0}>
      <Layer slot="cuticle" apart={apart}>
        <mesh onClick={pick('cuticle')} renderOrder={2}>
          <boxGeometry args={[W, 0.07, D, 1, 1, 1]} />
          <meshPhysicalMaterial color={wax} emissive={wax} emissiveIntensity={glow('cuticle', chosen)} transparent opacity={chosen === 'cuticle' ? 0.8 : 0.45} roughness={0.08} clearcoat={1} depthWrite={false} />
        </mesh>
      </Layer>
      <Layer slot="upper" apart={apart}><Skin id="upper" colour="#c3e86a" seed={3} holes={[]} chosen={chosen} onChoose={onChoose} /></Layer>
      <Layer slot="palisade" apart={apart}>
        <Instances limit={tall.length} onClick={pick('palisade')}>
          <capsuleGeometry args={[0.165, 0.7, 6, 16]} />
          <meshStandardMaterial color={tallColour} emissive={tallColour} emissiveIntensity={glow('palisade', chosen)} roughness={0.45} />
          {tall.map((c, i) => <Instance key={i} position={c.at} scale={[1, c.height / 1.03, 1]} />)}
        </Instances>
        <Dots at={tallDots} id="palisade" chosen={chosen} />
      </Layer>
      <Layer slot="spongy" apart={apart}>
        <Instances limit={loose.length} onClick={pick('spongy')}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={looseColour} emissive={looseColour} emissiveIntensity={glow('spongy', chosen)} roughness={0.5} />
          {loose.map((c, i) => <Instance key={i} position={c.at} scale={c.size} rotation={c.turn} />)}
        </Instances>
        <Dots at={looseDots} id="spongy" chosen={chosen} />
        <Tubes id="xylem" colour="#3f9bff" inside="#0d2c52" radius={0.17} at={[[-0.17, 0.18], [0.17, 0.18], [0, 0.34]]} chosen={chosen} onChoose={onChoose} />
        <Tubes id="phloem" colour="#ff9a3d" inside="#5a2a08" radius={0.12} at={[[-0.22, -0.17], [0, -0.22], [0.22, -0.17], [-0.1, -0.36], [0.12, -0.36]]} chosen={chosen} onChoose={onChoose} />
      </Layer>
      <Layer slot="lower" apart={apart}>
        <Skin id="lower" colour="#aedb5c" seed={5} holes={STOMATA} chosen={chosen} onChoose={onChoose} />
        {STOMATA.map(([x, z]) => <Stoma key={x} at={[x, 0.06, z]} chosen={chosen} onChoose={onChoose} />)}
      </Layer>
      <group ref={badges}>
        {LAYERS.map((l, i) => {
          const b = BADGES[l.id]!;
          return <Layer key={l.id} slot={b.slot} apart={apart}><Badge at={b.at} n={i + 1} on={chosen === l.id} onClick={() => onChoose(l.id)} /></Layer>;
        })}
      </group>
    </group>
  );
}

export function Layers3D(props: Props) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const part = LAYERS.find((l) => l.id === props.chosen);
  const real = part?.real;
  return (
    <div ref={box} className="stage3d" role="img" aria-label="A 3D model of the layers inside a leaf. Drag to turn it.">
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [3.4, 2.6, 8], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={['#ffffff', '#35502c', 1.5]} />
        <directionalLight position={[4, 7, 5]} intensity={1.7} color="#fff6e4" />
        <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#cfe4ff" />
        <Model {...props} onSpot={setSpot} />
        <OrbitControls enablePan={false} minDistance={4} maxDistance={30} minPolarAngle={0.35} maxPolarAngle={1.75} />
      </Canvas>
      {part && real && spot && (
        <Lens area={area} name={part.name} note={`Real photo: ${real.plant}`} spot={spot} photo={real} scale={lensSize(area.w, area.h) / real.span}
          ring={22} onClose={() => props.onChoose(null)} />
      )}
    </div>
  );
}
