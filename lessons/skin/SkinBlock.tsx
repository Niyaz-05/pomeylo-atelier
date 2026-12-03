/**
 * The 3D cut block of skin from the skin anatomy lab (millimetres), drawn with real-tissue materials and
 * microscopic texture on its cut sides. It can be made see-through, and it shows the model of what happens
 * in heat, cold and fright: vessels widen or narrow, sweat rises up the ducts, goosebumps form.
 */
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CodeStage, type Tools } from '../../src/engine/three/CodeStage';
import { applyQuality, makeTissueMaterial, quality, type TissueLook, type TissueMaterial } from '../../src/engine/three/tissue';
import type { BlockPart } from './content';
import type { Response } from './heat';
import { addHistology, type Pattern } from './histology';

const URL = '/models/skin-block.glb';
/** Lifts the block so that its middle is the centre of turning. */
const UP = 2.4;

type Look = TissueLook & { pattern?: Pattern; ghost?: number };
const wet = (color: string, more: Partial<Look> = {}): Look => ({ color, roughness: 0.4, clearcoat: 0.45, sheen: 0.3, rim: 0.2, ao: 0.75, mottle: 0.2, ...more });
/* Colours and textures as in the skin lab. `ghost` is how solid a tissue stays in the see-through view. */
const LOOKS: Record<string, Look> = {
  'stratum-corneum': wet('#e6cfa0', { roughness: 0.62, clearcoat: 0.15, mottleTint: '#c0a070', pattern: 'corneum', ghost: 0.2 }),
  'stratum-lucidum': wet('#efe0c4', { pattern: 'lucidum', ghost: 0.1 }),
  'stratum-granulosum': wet('#ac788e', { mottleTint: '#7a4c6c', pattern: 'granulosum', ghost: 0.14 }),
  'stratum-spinosum': wet('#d9a28a', { mottleTint: '#a8705c', pattern: 'spinosum', ghost: 0.14 }),
  'stratum-basale': wet('#955a42', { mottleTint: '#603424', pattern: 'basale', ghost: 0.18 }),
  melanocytes: wet('#4e2c1a'),
  'langerhans-cells': wet('#8a6fb8'),
  'papillary-dermis': wet('#e9b0ae', { mottleTint: '#c07878', pattern: 'papillary', ghost: 0.12 }),
  'reticular-dermis': wet('#d48c92', { mottleTint: '#a85a66', pattern: 'reticular', ghost: 0.09 }),
  'collagen-bundles': wet('#ecd2d0', { pattern: 'papillary', ghost: 0 }),
  'subcutaneous-fat': wet('#e8c870', { roughness: 0.32, clearcoat: 0.6, mottleTint: '#c89c40', pattern: 'fat', ghost: 0.07 }),
  'fibrous-septa': wet('#e8cfc6', { pattern: 'septa', ghost: 0.07 }),
  'deep-fascia': wet('#d8d4de', { clearcoat: 0.7, pattern: 'septa', ghost: 0.25 }),
  'hair-shaft': wet('#3a2417', { clearcoat: 0.6, sheenColor: '#b08a60' }),
  'inner-root-sheath': wet('#c8605e', { pattern: 'none' }),
  'hair-follicle': wet('#dcbaa6', { pattern: 'spinosum' }),
  'hair-bulb': wet('#8c5a40', { pattern: 'basale' }),
  'hair-papilla': wet('#e88c8c'),
  'arrector-pili': wet('#b8604e', { mottleTint: '#7a2a28' }),
  'sebaceous-gland': wet('#efd999', { clearcoat: 0.7 }),
  'eccrine-gland': wet('#c0608a', { pattern: 'none' }),
  'apocrine-gland': wet('#a870a8', { pattern: 'none' }),
  'meissner-corpuscle': wet('#eab672'),
  'merkel-discs': wet('#f0bc38'),
  'pacinian-corpuscle': wet('#eadcc6', { clearcoat: 0.85, pattern: 'papillary' }),
  'ruffini-ending': wet('#dcb878'),
  'free-nerve-endings': wet('#f0c630'),
  'hair-follicle-plexus': wet('#e8c468'),
  'cutaneous-nerve': wet('#e8c468', { pattern: 'none' }),
  'superficial-plexus': wet('#ffffff', { clearcoat: 0.75, rimColor: '#ff6a60' }),
  'deep-plexus': wet('#ffffff', { clearcoat: 0.75, rimColor: '#ff6a60' }),
  'lymphatic-vessels': wet('#8cc476'),
};
const VERTEX_COLOURED = ['superficial-plexus', 'deep-plexus'];
/** Hidden in the see-through view, to keep it clear. */
const HIDDEN_INSIDE = ['collagen-bundles', 'lymphatic-vessels', 'melanocytes', 'langerhans-cells'];

export const matches = (pattern: string, name: string) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : name === pattern);

interface Fx { uInflate: { value: number }; uBump: { value: THREE.Vector4 }; uSkin: { value: THREE.Color } }
/** Where the hair leaves the skin (x, z), the height of the goosebump (set per frame) and its radius. */
const BUMP = new THREE.Vector4(-1.75, -0.6, 0, 0.45);
const SKIN = '#c58a70';

/** Inflation (vessels), the goosebump round the hair, and a skin colour with creases on the top surface. */
function addEffects(material: THREE.Material, surface: boolean, fx: Fx) {
  const before = material.onBeforeCompile;
  if (surface) material.defines = { ...material.defines, SKIN_TOP: '' };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, fx);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uInflate; uniform vec4 uBump;\nvarying vec3 vSkinPos; varying vec3 vSkinN;')
      .replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        'transformed += objectNormal * uInflate;',
        'vSkinPos = transformed; vSkinN = objectNormal;',
        'vec2 skinAway = transformed.xz - uBump.xy;',
        'transformed.y += uBump.z * exp(-dot(skinAway, skinAway) / (uBump.w * uBump.w)) * smoothstep(-0.6, -0.05, transformed.y);',
      ].join('\n'));
    if (!surface) return;
    // The creases use the noise functions of the histology shader, which this material also carries.
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSkin; varying vec3 vSkinPos; varying vec3 vSkinN;')
      .replace('#include <alphamap_fragment>', [
        '#include <alphamap_fragment>',
        '#ifdef SKIN_TOP',
        'if (vSkinN.y > 0.55 && vSkinPos.y > -0.08) {',
        '  float px = length(fwidth(vSkinPos));',
        '  vec3 skin = uSkin * (0.88 + 0.24 * vn(vSkinPos * 5.0)) * (0.93 + 0.14 * vn(vSkinPos * 28.0));',
        '  if (vSkinPos.x < 0.6) {',
        '    vec2 a = vor(vec3(vSkinPos.x, 0.0, vSkinPos.z) / 0.42), b = vor(vec3(vSkinPos.x, 3.0, vSkinPos.z) / 0.16);',
        '    skin *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.09, a.y - a.x)) * clamp(1.6 - px * 2.0 / 0.42, 0.0, 1.0) - 0.12 * (1.0 - smoothstep(0.0, 0.1, b.y - b.x)) * clamp(1.6 - px * 2.0 / 0.16, 0.0, 1.0);',
        '  }',
        '  diffuseColor.rgb = skin * tissueAO;',
        '}',
        '#endif',
      ].join('\n'));
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}-skin${surface ? '-top' : ''}`;
}

/* Where each sweat gland's duct runs (from the model's own anchor points, mm): coil, then pore. */
const DUCTS: [[number, number, number], [number, number, number]][] = [
  [[-1.85, -1.8, -1.45], [-2.05, -0.01, -1.62]],
  [[1.62, -2.95, 0.4], [1.83, 0.01, 0.4]],
  [[2.35, -3.0, -1.2], [2.18, 0.01, -1.2]],
  [[1.15, -2.9, -1.35], [1.27, 0.01, -1.0]],
];
const DOTS = 9;
/* Beads on one pore: the first on the pore itself, the rest appear round it as sweating grows. */
const BEADS: [number, number][] = [[0, 0], [0.42, 0.22], [-0.32, 0.3], [0.12, -0.44], [-0.2, -0.32]];

/** Sweat rising in the ducts and beads on the surface (drawn much larger than life). */
function Sweat({ amount, moving }: { amount: number; moving: boolean }) {
  const meshes = useMemo(() => {
    const ball = new THREE.SphereGeometry(1, 20, 14);
    const drops = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: '#8fd0ff', emissive: '#2a78b8', emissiveIntensity: 0.6, roughness: 0.2 }), DUCTS.length * DOTS);
    const beads = new THREE.InstancedMesh(ball, new THREE.MeshPhysicalMaterial({ color: '#d4ecff', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.82, envMapIntensity: 2.5 }), DUCTS.length * BEADS.length);
    for (const m of [drops, beads]) { m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 5; }
    return { ball, drops, beads };
  }, []);
  useEffect(() => () => { meshes.ball.dispose(); (meshes.drops.material as THREE.Material).dispose(); (meshes.beads.material as THREE.Material).dispose(); }, [meshes]);
  const time = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [amount, moving, invalidate]);
  useFrame((_, dt) => {
    if (moving && amount > 0) { time.current += Math.min(dt, 0.1) * (0.08 + 0.2 * amount); invalidate(); }
    const m = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), at = new THREE.Vector3();
    DUCTS.forEach(([coil, pore], g) => {
      a.set(...coil); b.set(...pore);
      for (let k = 0; k < DOTS; k++) {
        at.lerpVectors(a, b, (time.current + k / DOTS) % 1);
        const r = amount > 0 && k < 3 + Math.round(amount * (DOTS - 3)) ? 0.055 : 0;
        meshes.drops.setMatrixAt(g * DOTS + k, m.makeScale(r, r, r).setPosition(at));
      }
      BEADS.forEach(([dx, dz], k) => {
        const r = amount > (k ? 0.45 : 0) ? (k ? 0.1 : 0.13 + 0.1 * amount) : 0;
        // The three thick-skin pores sit on ridges, which stand a little higher.
        meshes.beads.setMatrixAt(g * BEADS.length + k, m.makeScale(r, r * 0.65, r).setPosition(b.x + dx, b.y + r * 0.45 + (g ? 0.05 : 0), b.z + dz));
      });
    });
    meshes.drops.instanceMatrix.needsUpdate = meshes.beads.instanceMatrix.needsUpdate = true;
  });
  return <><primitive object={meshes.drops} /><primitive object={meshes.beads} /></>;
}

interface BlockProps { parts: BlockPart[]; seeThrough: boolean; heat?: Response; moving?: boolean; tools: Tools }

function Block({ parts, seeThrough, heat, moving = false, tools }: BlockProps) {
  const gltf = useLoader(GLTFLoader, URL);
  const invalidate = useThree((s) => s.invalidate);

  const model = useMemo(() => {
    const root = gltf.scene.clone(true);
    const meshes: { id: string; mesh: THREE.Mesh; material: TissueMaterial; base: THREE.Color; fx: Fx; look: Look }[] = [];
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const id = LOOKS[o.name] ? o.name : (o.parent?.name ?? o.name);
      const look = LOOKS[id] ?? wet('#d8a0a0');
      const material = makeTissueMaterial(look, !!o.geometry.getAttribute('_tissue'));
      material.vertexColors = VERTEX_COLOURED.includes(id) && !!o.geometry.getAttribute('color');
      // Always in the see-through pass, so that changing views never rebuilds a shader.
      material.transparent = true;
      addHistology(material, look.pattern ?? 'none', 'block');
      const fx: Fx = { uInflate: { value: 0 }, uBump: { value: BUMP.clone() }, uSkin: { value: new THREE.Color(SKIN) } };
      addEffects(material, id === 'stratum-corneum', fx);
      o.material = material;
      o.userData.part = id;
      meshes.push({ id, mesh: o, material, base: material.color.clone(), fx, look });
    });
    return { root, meshes };
  }, [gltf]);
  useEffect(() => () => model.meshes.forEach((m) => m.material.dispose()), [model]);
  useEffect(() => quality.subscribe((level) => { model.meshes.forEach((m) => applyQuality(m.material, level)); invalidate(); }), [model, invalidate]);

  const partOf = (id: string) => parts.find((p) => p.nodes.some((n) => matches(n, id)));

  useEffect(() => {
    const vessels = heat?.vessels ?? 0, bumps = heat?.bumps ?? 0, sweat = heat?.sweat ?? 0;
    for (const m of model.meshes) {
      const part = partOf(m.id);
      const on = !!part && part.id === tools.chosen;
      const ghost = seeThrough && m.look.ghost !== undefined;
      m.mesh.visible = !(seeThrough && HIDDEN_INSIDE.includes(m.id)) && !(ghost && m.look.ghost === 0);
      // Tapping reaches only parts that are named; a see-through sheet never blocks a tap.
      m.mesh.raycast = part && !ghost ? (m.mesh instanceof THREE.InstancedMesh ? THREE.InstancedMesh.prototype.raycast : THREE.Mesh.prototype.raycast) : () => {};
      m.material.color.copy(m.base).multiplyScalar(tools.chosen && !on ? 0.6 : 1);
      m.material.emissive.set(on ? '#ffb020' : '#000000');
      m.material.emissiveIntensity = on ? 0.25 : 0;
      m.material.opacity = ghost ? m.look.ghost! : 1;
      m.material.depthWrite = !ghost;
      m.mesh.renderOrder = ghost ? 2 : 0;
      m.fx.uInflate.value = 0;
      m.fx.uBump.value.z = 0.55 * bumps;
      if (VERTEX_COLOURED.includes(m.id)) {
        const near = m.id === 'superficial-plexus' ? 1 : 0.6;
        m.fx.uInflate.value = (vessels > 0 ? 0.04 : 0.016) * vessels * near;
        if (vessels > 0) { m.material.emissive.set('#d81c10'); m.material.emissiveIntensity = 0.35 * vessels * near; }
        else m.material.color.lerp(new THREE.Color('#8c7478'), -0.6 * vessels);
      }
      if (heat && m.id === 'papillary-dermis') {
        m.material.color.lerp(new THREE.Color(vessels > 0 ? '#e0483c' : '#efe2de'), Math.abs(vessels) * 0.7);
        m.material.opacity = m.look.ghost! + Math.max(0, vessels) * 0.12;
      }
      if (m.id === 'stratum-corneum') {
        m.fx.uSkin.value.set(SKIN).lerp(new THREE.Color(vessels > 0 ? '#c8503e' : '#dccac6'), Math.abs(vessels) * 0.75);
        // The surface stays solid enough in the heat model to show its colour and its drops.
        if (heat) m.material.opacity = 0.34;
      }
      if (m.id === 'arrector-pili' && bumps > 0) { m.fx.uInflate.value = 0.025 * bumps; m.material.emissive.set('#c02818'); m.material.emissiveIntensity = 0.4 * bumps; }
      if (m.id === 'eccrine-gland' && sweat > 0) { m.material.emissive.set('#2a8ae0'); m.material.emissiveIntensity = 0.45 * sweat; }
    }
    invalidate();
  }, [model, parts, seeThrough, heat, tools.chosen, invalidate]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group position={[0, UP, 0]}>
      <primitive object={model.root} onClick={(e: { object: THREE.Object3D; delta: number; stopPropagation: () => void }) => {
        const part = partOf(e.object.userData.part as string);
        if (part && e.delta < 6) tools.pick(part.id).onClick(e);
      }} />
      {heat && <Sweat amount={heat.sweat} moving={moving} />}
    </group>
  );
}

export interface SkinStageProps { parts: BlockPart[]; seeThrough: boolean; heat?: Response; moving?: boolean; chosen: string | null; onChoose: (id: string | null) => void }

export function SkinStage({ parts, seeThrough, heat, moving, chosen, onChoose }: SkinStageProps) {
  const anchors = useMemo(() => Object.fromEntries(parts.map((p) => [p.id, [p.at[0], p.at[1] + UP, p.at[2]] as [number, number, number]])), [parts]);
  return (
    <CodeStage studio parts={parts} anchors={anchors} chosen={chosen} onChoose={onChoose} from={seeThrough ? [0.25, 0.42, 1] : [0.3, 0.36, 1]} radius={4.4} label="A 3D block of skin.">
      {(tools) => <Block parts={parts} seeThrough={seeThrough} heat={heat} moving={moving} tools={tools} />}
    </CodeStage>
  );
}
