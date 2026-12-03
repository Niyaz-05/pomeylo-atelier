/**
 * A 3D teaching model built in code (for things that have no photographed or scanned model), shown the
 * same way as the organ models: numbered parts, one part lit while the others step back, and a real
 * photograph of the chosen part in a circle. The lesson draws the meshes; this draws everything round them.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import type { ModelPart } from '../types';
import { Lens, lensSize } from '../ui/Lens';
import { useSize } from '../ui/parts';
import { Badge } from './Badge';
import { Lighting } from './Lighting';

export interface CodePart { id: string; name: string; text: string; beyond?: boolean; real?: ModelPart['real'] }

/** Helpers handed to the lesson's drawing, so that choosing and dimming look the same everywhere. */
export interface Tools {
  /** The part's colour, faded when another part is the one being looked at. */
  tone: (colour: string, id: string) => THREE.Color;
  /** Emissive strength: lit when chosen. */
  glow: (id: string) => number;
  /** Props for a mesh or group that, when tapped, chooses the part. */
  pick: (id: string) => { onClick: (e: { stopPropagation: () => void }) => void };
  chosen: string | null;
}

export interface CodeStageProps {
  parts: CodePart[];
  /** Where each part's number floats, in model units. */
  anchors: Record<string, [number, number, number]>;
  chosen: string | null;
  onChoose: (id: string | null) => void;
  /** Direction the model is first seen from, and the radius of a ball that holds all of it. */
  from: [number, number, number];
  radius: number;
  label: string;
  /** Light it like the anatomy labs: soft studio light and reflections, for tissue materials. */
  studio?: boolean;
  children: (tools: Tools) => ReactNode;
}
interface Found { x: number; y: number }

function Contents({ parts, anchors, chosen, onChoose, from, radius, children, onSpot }: CodeStageProps & { onSpot: (spot: Found | null) => void }) {
  const { camera, size, invalidate } = useThree();
  const [fx, fy, fz] = from;
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const half = (c.fov * Math.PI) / 360;
    const narrow = Math.min(half, Math.atan(Math.tan(half) * (size.width / size.height)));
    c.position.set(fx, fy, fz).normalize().multiplyScalar((radius * 0.98) / Math.sin(narrow));
    c.lookAt(0, 0, 0);
    invalidate();
  }, [camera, fx, fy, fz, radius, size.width, size.height, invalidate]);
  useEffect(() => invalidate(), [chosen, parts, invalidate]);

  const last = useRef('');
  useFrame((state) => {
    const v = new THREE.Vector3();
    const spots = parts.map((p) => {
      v.set(...anchors[p.id]!).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    });
    state.gl.domElement.dataset.spots = JSON.stringify(spots);
    const at = spots[parts.findIndex((p) => p.id === chosen)];
    const found = at ? { x: at[0]!, y: at[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  const tools: Tools = {
    chosen,
    tone: (colour, id) => (chosen && chosen !== id ? new THREE.Color(colour).lerp(new THREE.Color('#33413a'), 0.5) : new THREE.Color(colour)),
    glow: (id) => (chosen === id ? 0.24 : 0),
    pick: (id) => ({ onClick: (e) => { e.stopPropagation(); onChoose(id); } }),
  };
  return (
    <>
      {children(tools)}
      {parts.map((p, i) => <Badge key={p.id} at={anchors[p.id]!} n={i + 1} on={chosen === p.id} onClick={() => onChoose(p.id)} />)}
    </>
  );
}

export function CodeStage(props: CodeStageProps) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const part = props.parts.find((p) => p.id === props.chosen);
  const real = part?.real;
  return (
    <div ref={box} className="stage3d" role="img" aria-label={`${props.label} Drag to turn it.`}>
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 9], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        {props.studio ? <Lighting /> : (
          <>
            <hemisphereLight args={['#ffffff', '#3a4638', 1.5]} />
            <directionalLight position={[4, 7, 6]} intensity={1.6} color="#fff6e4" />
            <directionalLight position={[-6, 1, -3]} intensity={0.6} color="#cfe4ff" />
          </>
        )}
        <Contents {...props} onSpot={setSpot} />
        <OrbitControls enablePan={false} minDistance={3} maxDistance={40} />
      </Canvas>
      {part && real && spot && (
        <Lens area={area} name={part.name} note={`Real photo: ${real.from}`} spot={spot} photo={real} scale={lensSize(area.w, area.h) / real.span}
          ring={22} onClose={() => props.onChoose(null)} />
      )}
    </div>
  );
}
