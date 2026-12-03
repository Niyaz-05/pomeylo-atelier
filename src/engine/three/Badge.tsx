import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

function draw(n: number, on: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d')!;
  g.beginPath(); g.arc(48, 48, 38, 0, Math.PI * 2);
  g.fillStyle = on ? '#ffd24a' : 'rgba(10,18,12,0.78)'; g.fill();
  g.lineWidth = 7; g.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.9)'; g.stroke();
  g.fillStyle = on ? '#15200f' : '#ffffff'; g.font = '600 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 48, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A numbered dot floating on a 3D model, the same size on screen however far the camera stands. */
export function Badge({ at, n, on, onClick }: { at: [number, number, number]; n: number; on: boolean; onClick: () => void }) {
  const texture = useMemo(() => draw(n, on), [n, on]);
  useEffect(() => () => texture.dispose(), [texture]);
  const canvas = useThree((s) => s.gl.domElement);
  const ref = useRef<THREE.Sprite>(null);
  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const c = camera as THREE.PerspectiveCamera, s = ref.current!;
    const perPixel = (2 * Math.tan((c.fov * Math.PI) / 360) * c.position.distanceTo(s.getWorldPosition(world))) / size.height;
    s.scale.setScalar(perPixel * (on ? 46 : size.height < 320 ? 34 : 40));
  });
  return (
    <sprite ref={ref} position={at} renderOrder={10} onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => { canvas.style.cursor = 'pointer'; }} onPointerOut={() => { canvas.style.cursor = ''; }}>
      <spriteMaterial map={texture} depthTest={false} toneMapped={false} />
    </sprite>
  );
}
