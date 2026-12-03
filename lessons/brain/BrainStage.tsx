/**
 * The 3D picture of this lesson: the lab's brain model (public/models/brain.glb) set inside a see-through body
 * (public/models/body.glb, see make-body.mjs). A view says what is shown, what is glass and whether the brain
 * is cut down the middle. Numbers mark the named parts; a chosen part lights up.
 */
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Badge } from '../../src/engine/three/Badge';
import { Lighting } from '../../src/engine/three/Lighting';
import { applyQuality, hasTissueData, makeTissueMaterial, quality, type TissueLook, type TissueMaterial } from '../../src/engine/three/tissue';
import { Lens, lensSize } from '../../src/engine/ui/Lens';
import { useSize } from '../../src/engine/ui/parts';
import fit from './body-fit.json';
import { regionOf, regionsOf, type Part, type Region } from './brain';
import { section } from './section';
import { BODY_NODES, PART_NAMES, type View } from './views';

const BRAIN = '/models/brain.glb', BODY = '/models/body.glb';
const FIT = new THREE.Matrix4().fromArray(fit.brain);
/** The middle plane of the brain, carried with it into the body; the kept side is the body's right (-x). */
const CUT = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.0006).applyMatrix4(FIT);

const wet = (color: string, extra: Partial<TissueLook> = {}): TissueLook => ({ color, roughness: 0.46, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: '#ffe0d8', rim: 0.28, rimColor: '#ff9a86', ao: 0.9, mottle: 0.28, mottleTint: '#a8706a', ...extra });
/** Natural tissue colours, and soft added colours to tell the regions apart. */
const NATURAL: Record<Region, string> = { fore: '#c79a90', hunger: '#c49086', mid: '#d3b49c', pons: '#d6bba2', cerebellum: '#b98479', medulla: '#d9c1a8' };
const TINT: Record<Region, string> = { fore: '#cf8f8a', hunger: '#d9702f', mid: '#dfae42', pons: '#b4a0cc', cerebellum: '#6f9cc0', medulla: '#7fae7c' };
/** Looks that go by the structure, whatever the region: white matter, bridges of fibres and fluid spaces. */
const special = (node: string): string | null =>
  /ventricle|aqueduct|central-canal/.test(node) ? '#7d5c55' : /white-matter|corpus-callosum|fornix|commissure/.test(node) ? '#e4d4c0' : null;

const BODY_LOOKS: Record<string, TissueLook> = {
  skull: wet('#e6dac2', { roughness: 0.6, clearcoat: 0.2, mottleTint: '#bda988' }),
  backbone: wet('#e3d3b4', { roughness: 0.6, clearcoat: 0.2, mottleTint: '#b49c78', rimColor: '#fff0d0' }),
  'spinal-cord': wet('#f0d27a', { mottle: 0, ao: 0 }),
  nerves: wet('#f2cf58', { mottle: 0, ao: 0, clearcoat: 0.6 }),
  'long-nerves': wet('#e8913a', { mottle: 0, ao: 0, clearcoat: 0.6 }),
  'eye-nerves': wet('#e8913a', { mottle: 0, ao: 0 }),
};

/** Glass: clear where seen face on, visible where the surface turns away. Used for skin and see-through parts. */
function glass(colour: string, base: number, edge: number, power = 2.2) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.FrontSide,
    uniforms: { uColour: { value: new THREE.Color(colour) }, uBase: { value: base }, uEdge: { value: edge }, uPower: { value: power } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uColour; uniform float uBase; uniform float uEdge; uniform float uPower; varying vec3 vN; varying vec3 vV; void main() { float edge = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColour, uBase + uEdge * pow(edge, uPower));\n#include <colorspace_fragment>\n}',
  });
}

/** The brain is cut just past its middle, in the brain model's own metres. */
const MID = 0.0008;
/** The outer folds are not cut: their inner side is the surface one sees on a real brain cut down the middle. */
const FOLDS = /gyr|lobule|cuneus|pole|cortex|region|planum|operculum|insula|olfactory/;
/** Where cut faces lie on one another, the later in this list is on top. */
const LAYERS = [/white-matter/, /cerebell|vermis/, /thalamus|midbrain|pons|medulla|tectum|peduncle/, /cerebellar-white/, /hypothalamus|corpus-callosum|fornix|commissure|chiasm|pineal/, /ventricle|aqueduct|canal/];
const layer = (node: string) => LAYERS.reduce((top, test, i) => (test.test(node) ? i + 1 : top), 0);

/** The cut face of one structure as a mesh, or null where the cut misses it. */
function face(mesh: THREE.Mesh, node: string): THREE.Mesh | null {
  const g = mesh.geometry;
  g.computeBoundingBox();
  if (FOLDS.test(node) || g.boundingBox!.min.x >= MID || g.boundingBox!.max.x <= MID) return null;
  // The file may keep positions and normals woven together, so they are read out one by one.
  const p = g.getAttribute('position'), packed = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) packed.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
  const points = section(packed, g.index!.array, MID);
  if (!points.length) return null;
  const flat = new THREE.BufferGeometry();
  flat.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  flat.translate(0.00006 * (layer(node) + 1), 0, 0);
  flat.computeVertexNormals();
  const made = new THREE.Mesh(flat);
  made.userData.made = true;
  return made;
}

interface Item {
  mesh: THREE.Mesh;
  /** The mesh's own place in the body's metres. */
  matrix: THREE.Matrix4;
  node: string;
  /** The named part it belongs to, if the view names or shows it. */
  part: Part | null;
  material: THREE.Material;
  /** 0 solid, 1 see-through. */
  order: number;
}

/** A point of a part that can be seen from the first viewpoint, near the middle of what can be seen. */
function anchor(own: Item[], solid: THREE.Mesh[], from: THREE.Vector3, cut: boolean, taken: THREE.Vector3[]): THREE.Vector3 {
  const total = own.reduce((n, i) => n + i.mesh.geometry.getAttribute('position').count, 0);
  const step = Math.max(1, Math.floor(total / 80));
  const points: THREE.Vector3[] = [];
  for (const item of own) {
    const p = item.mesh.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i += step) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(item.matrix);
      if (!cut || CUT.distanceToPoint(v) >= -0.0004) points.push(v);
    }
  }
  const mine = new Set(own.map((i) => i.mesh));
  const ray = new THREE.Raycaster(), back = from.clone().negate(), start = new THREE.Vector3();
  const seen = points.filter((v) => {
    ray.set(start.copy(v).addScaledVector(from, 1), back);
    // A hit on a cut-away place does not hide anything.
    const hit = ray.intersectObjects(solid, false).find((h) => !cut || CUT.distanceToPoint(h.point) >= -0.0004);
    return !hit || mine.has(hit.object as THREE.Mesh) || hit.distance > 0.996;
  });
  const pool = seen.length ? seen : points;
  const middle = pool.reduce((sum, v) => sum.add(v), new THREE.Vector3()).divideScalar(Math.max(1, pool.length));
  const apart = (u: THREE.Vector3, v: THREE.Vector3) => { const d = u.clone().sub(v); return d.addScaledVector(from, -d.dot(from)).length(); };
  const free = pool.filter((v) => taken.every((t) => apart(v, t) > 0.017));
  return (free.length ? free : pool).reduce((best, v) => (apart(v, middle) < apart(best, middle) ? v : best), pool[0] ?? middle);
}

interface Props { view: View; chosen: string | null; onChoose: (id: string) => void; /** Numbers stay, but a chosen part does not open a photo. */ plain?: boolean }
interface Found { x: number; y: number }

function Scene({ view, chosen, onChoose, onSpot }: Props & { onSpot: (spot: Found | null) => void }) {
  const [brain, body] = useLoader(GLTFLoader, [BRAIN, BODY]) as unknown as [{ scene: THREE.Group }, { scene: THREE.Group }];
  const { camera, size, invalidate, gl } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  useEffect(() => { gl.localClippingEnabled = true; }, [gl]);

  const items = useMemo(() => {
    const list: Item[] = [];
    const named = view.parts.map((p) => p.id);
    const shown = [...named, ...(view.also ?? [])];
    const apart = shown.includes('hunger');
    const ghost = view.ghost ?? [];
    brain.scene.updateMatrixWorld(true);
    brain.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const node = o.name, region = regionOf(node);
      if (!region || (view.cut && node.startsWith('left-'))) return;
      // A part named in the view comes before one that is only drawn.
      const part = shown.find((id) => regionsOf(id, apart).includes(region)) ?? null;
      if (!part) return;
      const seeThrough = ghost.includes(part);
      // Inner structures cannot be seen through the outer folds, and would muddy a glass part.
      if (seeThrough && !/gyr|lobule|cuneus|pole|cortex|region|planum|operculum/.test(node) && part === 'fore') return;
      const base = view.tint ? TINT[region] : NATURAL[region];
      const colour = special(node) ?? base;
      // In the tinted cut view, white matter keeps a trace of its region's colour.
      const mixed = view.tint && special(node) ? `#${new THREE.Color(colour).lerp(new THREE.Color(base), 0.55).getHexString()}` : colour;
      let material: THREE.Material;
      if (seeThrough) material = glass(base, 0.05, 0.5, 2);
      else {
        const tissue = makeTissueMaterial(wet(mixed, view.tint ? { mottle: 0.14 } : {}), hasTissueData(o));
        tissue.userData.base = tissue.color.clone();
        if (view.cut && !FOLDS.test(node)) tissue.clippingPlanes = [CUT];
        material = tissue;
      }
      const matrix = FIT.clone().multiply(o.matrixWorld);
      list.push({ mesh: o, matrix, node, part, material, order: seeThrough ? 2 : 0 });
      const cut = view.cut ? face(o, node) : null;
      if (cut) {
        // A cut face is paler than the surface and evenly lit, as freshly cut tissue is.
        const pale = `#${new THREE.Color(mixed).lerp(new THREE.Color('#f3e2d4'), special(node) ? 0 : 0.22).getHexString()}`;
        const flat = makeTissueMaterial(wet(pale, { roughness: 0.7, clearcoat: 0.12, sheen: 0, rim: 0, mottle: 0 }), false);
        flat.userData.base = flat.color.clone();
        list.push({ mesh: cut, matrix, node, part, material: flat, order: 0 });
      }
    });
    body.scene.updateMatrixWorld(true);
    body.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const node = o.name;
      const part = shown.find((id) => BODY_NODES[id]?.includes(node)) ?? null;
      let material: THREE.Material, order = 0;
      if (node === 'skin') { if (!view.skin) return; material = glass('#c9a99c', 0.035, 0.5, 2.4); order = 4; }
      else if (node === 'bones') { if (!view.bones) return; material = glass('#cfc6b4', 0.015, 0.22, 1.8); order = 3; }
      else if (!part) return;
      else if (ghost.includes(part)) {
        const nerve = part === 'brain-nerves' || part === 'cord-nerves';
        material = glass(nerve ? '#d9b24c' : '#d8ccb2', nerve ? 0.12 : 0.03, nerve ? 0.25 : 0.42, 1.8);
        order = 2;
      } else {
        const tissue = makeTissueMaterial(BODY_LOOKS[node]!, hasTissueData(o));
        tissue.userData.base = tissue.color.clone();
        material = tissue;
      }
      list.push({ mesh: o, matrix: o.matrixWorld.clone(), node, part, material, order });
    });
    return list;
  }, [brain, body, view]);
  useEffect(() => () => items.forEach((i) => { i.material.dispose(); if (i.mesh.userData.made) i.mesh.geometry.dispose(); }), [items]);
  useEffect(() => quality.subscribe((level) => { items.forEach((i) => { if (i.material instanceof THREE.MeshPhysicalMaterial) applyQuality(i.material as TissueMaterial, level); }); invalidate(); }), [items, invalidate]);

  // Light the chosen part and step the others back.
  useEffect(() => {
    const picked = view.parts.some((p) => p.id === chosen) ? chosen : null;
    for (const item of items) {
      const on = !!picked && item.part === picked;
      const named = view.parts.some((p) => p.id === item.part);
      if (item.material instanceof THREE.ShaderMaterial) {
        if (item.node === 'skin' || item.node === 'bones') continue;
        const u = item.material.uniforms;
        u.uBase ??= { value: 0 };
        item.material.userData.rest ??= { base: u.uBase!.value as number, colour: (u.uColour!.value as THREE.Color).clone() };
        const rest = item.material.userData.rest as { base: number; colour: THREE.Color };
        u.uBase!.value = on && named ? 0.42 : rest.base;
        (u.uColour!.value as THREE.Color).copy(on && named ? new THREE.Color('#ffbe3c') : rest.colour);
        continue;
      }
      const m = item.material as TissueMaterial;
      const dim = picked && !on ? 0.72 : 1;
      m.color.copy(m.userData.base as THREE.Color).multiplyScalar(dim);
      m.emissive.set(on ? '#ffae1c' : '#000000');
      m.emissiveIntensity = on ? 0.34 : 0;
    }
    invalidate();
  }, [items, view, chosen, invalidate]);

  const from = useMemo(() => new THREE.Vector3(...view.from).normalize(), [view]);

  const anchors = useMemo(() => {
    // Copies standing where the parts are drawn, for looking along lines of sight. Only solid things can hide a number.
    const side = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const placed = items.map((i) => {
      const copy = new THREE.Mesh(i.mesh.geometry, side);
      copy.matrixAutoUpdate = false; copy.matrix.copy(i.matrix); copy.matrixWorld.copy(i.matrix);
      return { ...i, mesh: copy };
    });
    const solid = placed.filter((i) => i.order === 0).map((i) => i.mesh);
    const taken: THREE.Vector3[] = [];
    return view.parts.map((part) => {
      if (part.spot) return new THREE.Vector3(...part.spot);
      const own = placed.filter((i) => i.part === part.id);
      if (!own.length) return null;
      const at = anchor(own, solid, from, !!view.cut, taken);
      taken.push(at);
      return at;
    });
  }, [items, view, from]);

  // Stand where the view asks, just far enough to see what it frames.
  useEffect(() => {
    const box = new THREE.Box3();
    if (view.frame) {
      const [low, high, wide] = view.frame;
      const z = high - low > 1 ? 0 : -0.022;
      box.set(new THREE.Vector3(-wide / 2, low, z - 0.01), new THREE.Vector3(wide / 2, high, z + 0.01));
    } else {
      for (const i of items) {
        i.mesh.geometry.computeBoundingBox();
        box.union(i.mesh.geometry.boundingBox!.clone().applyMatrix4(i.matrix));
      }
      if (view.cut) box.max.x = Math.min(box.max.x, 0);
    }
    const centre = box.getCenter(new THREE.Vector3()), extent = box.getSize(new THREE.Vector3());
    const right = new THREE.Vector3(0, 1, 0).cross(from).normalize(), up = from.clone().cross(right);
    const across = (axis: THREE.Vector3) => Math.abs(axis.x) * extent.x + Math.abs(axis.y) * extent.y + Math.abs(axis.z) * extent.z;
    // A framed view gives its own width as seen on screen.
    const wide = view.frame ? view.frame[2] : across(right), high = view.frame ? view.frame[1] - view.frame[0] : across(up);
    const c = camera as THREE.PerspectiveCamera, tan = Math.tan((c.fov * Math.PI) / 360);
    const distance = Math.max(high / 2 / tan, wide / 2 / (tan * (size.width / size.height))) * 1.08 + (view.frame ? 0.05 : across(from) / 2);
    c.position.copy(centre).addScaledVector(from, distance);
    c.lookAt(centre);
    controls?.target.copy(centre);
    controls?.update();
    invalidate();
  }, [camera, controls, items, view, from, size.width, size.height, invalidate]);

  const last = useRef('');
  useFrame((state) => {
    const v = new THREE.Vector3();
    const spots = anchors.map((a) => {
      if (!a) return null;
      v.copy(a).project(state.camera);
      return [Math.round(((v.x + 1) / 2) * state.size.width), Math.round(((1 - v.y) / 2) * state.size.height)];
    });
    state.gl.domElement.dataset.spots = JSON.stringify(spots);
    state.gl.domElement.dataset.view = view.id;
    state.gl.domElement.dataset.chosen = chosen ?? '';
    const at = spots[view.parts.findIndex((p) => p.id === chosen)];
    const found = at ? { x: at[0]!, y: at[1]! } : null;
    const key = JSON.stringify(found);
    if (key !== last.current) { last.current = key; onSpot(found); }
  });

  return (
    <>
      {items.map((i) => (
        <mesh key={`${view.id}-${i.mesh.uuid}`} geometry={i.mesh.geometry} material={i.material} matrix={i.matrix} matrixAutoUpdate={false} renderOrder={i.order}
          raycast={i.order === 0 && view.parts.some((p) => p.id === i.part) ? THREE.Mesh.prototype.raycast : () => null}
          onClick={i.order === 0 && view.parts.some((p) => p.id === i.part) ? (e) => {
            // A click on the half that is cut away falls through to what is behind it.
            if (view.cut && CUT.distanceToPoint(e.point) < -0.0006) return;
            e.stopPropagation(); onChoose(i.part!);
          } : undefined} />
      ))}
      {view.parts.map((part, i) => anchors[i] && <Badge key={`${view.id}-${part.id}`} at={anchors[i]!.toArray()} n={i + 1} on={chosen === part.id} onClick={() => onChoose(part.id)} />)}
    </>
  );
}

export function BrainStage(props: Props & { onClose: () => void }) {
  const [box, area] = useSize<HTMLDivElement>();
  const [spot, setSpot] = useState<Found | null>(null);
  const part = props.view.parts.find((p) => p.id === props.chosen);
  const real = props.plain ? undefined : part?.real;
  return (
    <div ref={box} className="stage3d" role="img" aria-label="A 3D model of the brain and body. Drag to turn it."
      style={{ background: 'radial-gradient(ellipse at 50% 44%, #324250 0%, #17212b 50%, #080c11 100%)' }}>
      <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 1.6, 1.2], fov: 26, near: 0.01, far: 40 }} gl={{ antialias: true, alpha: true }}>
        <Lighting />
        <Suspense fallback={null}>
          <Scene {...props} onSpot={setSpot} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.25} maxDistance={12} />
      </Canvas>
      {part && real && spot && (
        <Lens area={area} name={part.name ?? PART_NAMES[part.id]} note={`Real photo: ${real.from}`} spot={spot} photo={real} scale={lensSize(area.w, area.h) / real.span}
          ring={20} onClose={props.onClose} />
      )}
    </div>
  );
}
