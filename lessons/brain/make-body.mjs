/**
 * Builds public/models/body.glb and body-fit.json: a see-through human figure with its skull, backbone and bones,
 * and its nervous system, to stand round the lab's brain model.
 *
 *   node lessons/brain/make-body.mjs <human-atlas>/public/models
 *
 * Skin, bones and the small nerves near the eyes are BodyParts3D 4.0 (CC BY 4.0) as converted by Human Atlas.
 * The data has no spinal cord and no body nerves, so those are DRAWN here: the cord down the middle of the real
 * vertebrae, and the main nerves beside the real ribs and limb bones. They show where nerves run; they are not scans.
 * body-fit.json holds the matrix that puts the lab's brain (public/models/brain.glb) inside this skull.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { smoothPelvis } from '../../tools/anatomy/smooth-pelvis.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const labs = path.resolve(here, '../../..');
const load = (file) => import(pathToFileURL(path.join(labs, file)).href);
const { Document, NodeIO } = await load('heart/node_modules/@gltf-transform/core/dist/index.js');
const { MeshoptSimplifier } = await load('skin/node_modules/meshoptimizer/index.js');
await MeshoptSimplifier.ready;

const dir = process.argv[2];
if (!dir) throw new Error('give the folder that holds atlas.json');
const atlasBytes = fs.readFileSync(path.join(dir, 'atlas.json'));
const atlas = JSON.parse(atlasBytes);
const chunks = new Map();
const chunk = (i) => chunks.get(i) ?? chunks.set(i, fs.readFileSync(path.join(dir, atlas.chunks[i].url.split('/').pop()))).get(i);
function read(p) {
  const b = chunk(p.chunk), at = (o, n) => b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n);
  return {
    positions: new Float32Array(at(p.positions, p.vertexCount * 12)),
    normals: Float32Array.from(new Int16Array(at(p.normals, p.vertexCount * 6)), (v) => v / 32767),
    indices: new Uint32Array(at(p.indices, p.indexCount * 4)),
  };
}
const every = (test) => { const found = atlas.parts.filter((p) => test(p.name, p)); if (!found.length) throw new Error(`no parts for ${test}`); return found; };
const named = (...names) => every((n) => names.includes(n));
const points = (parts) => parts.flatMap((p) => { const f = read(p).positions, out = []; for (let i = 0; i < f.length; i += 3) out.push(new THREE.Vector3(f[i], f[i + 1], f[i + 2])); return out; });
const mean = (list) => list.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(list.length);

/* ---------- where the lab's brain goes ---------- */
const brain = await new NodeIO().read(path.join(here, 'public', 'models', 'brain.glb'));
const brainPoints = (names) => names.flatMap((name) => {
  const node = brain.getRoot().listNodes().find((n) => n.getName() === name);
  if (!node) throw new Error(`no brain node ${name}`);
  const a = node.getMesh().listPrimitives()[0].getAttribute('POSITION'), out = [], v = [0, 0, 0];
  for (let i = 0; i < a.getCount(); i++) out.push(new THREE.Vector3(...a.getElement(i, v)));
  return out;
});
const sides = (lab, atlasName) => ['left', 'right'].map((s) => [[`${s}-${lab}`], [atlasName(s)]]);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const PAIRS = [
  [['midbrain', 'tectum', 'left-cerebral-peduncle', 'right-cerebral-peduncle'], ['Midbrain', 'Peduncle of midbrain']],
  [['pons'], ['Pons']], [['medulla-oblongata'], ['Medulla oblongata']], [['corpus-callosum'], ['Corpus callosum']], [['hypothalamus'], ['Hypothalamus']],
  [['left-cerebellar-hemisphere', 'right-cerebellar-hemisphere', 'vermis'], ['Cerebellum']],
  ...sides('thalamus', (s) => `${cap(s)} thalamus`), ...sides('caudate-nucleus', (s) => `${cap(s)} caudate nucleus`),
  ...sides('putamen', (s) => `${cap(s)} putamen`), ...sides('hippocampus', (s) => `${cap(s)} hippocampus`),
  ...sides('superior-parietal-lobule', (s) => `${cap(s)} superior parietal lobule`), ...sides('insula', (s) => `${cap(s)} insula`),
  [['left-cerebral-white-matter'], ['White matter of left cerebral hemisphere']], [['right-cerebral-white-matter'], ['White matter of right cerebral hemisphere']],
];
// The middle of a structure's box is steadier than the average of its points, which depends on how finely it is cut.
const centre = (list) => new THREE.Box3().setFromPoints(list).getCenter(new THREE.Vector3());
const from = PAIRS.map(([a]) => centre(brainPoints(a))), to = PAIRS.map(([, b]) => centre(points(named(...b))));
/** Least squares: the 3×4 matrix that carries `from` onto `to`. */
function affine(a, b) {
  const rows = [0, 1, 2].map((axis) => {
    const m = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0]);
    a.forEach((p, i) => { const h = [p.x, p.y, p.z, 1]; for (let r = 0; r < 4; r++) { for (let c = 0; c < 4; c++) m[r][c] += h[r] * h[c]; m[r][4] += h[r] * b[i].getComponent(axis); } });
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k < 5; k++) m[r][k] -= f * m[c][k]; }
    return m.map((row, i) => row[4] / row[i]);
  });
  return new THREE.Matrix4().set(...rows[0], ...rows[1], ...rows[2], 0, 0, 0, 1);
}
const fit = affine(from, to);
const rms = Math.sqrt(from.reduce((s, p, i) => s + p.clone().applyMatrix4(fit).distanceToSquared(to[i]), 0) / from.length);
console.log('brain fitted on', PAIRS.length, 'structures, RMS', (rms * 1000).toFixed(1), 'mm');
// The deep structures set the place; the outer folds would then reach into the bone of this (different) skull,
// so the brain is drawn a little smaller, about a point near its middle, to sit inside it.
const MIDDLE = new THREE.Vector3(0, 1.632, -0.019);
fit.premultiply(new THREE.Matrix4().makeTranslation(-MIDDLE.x, -MIDDLE.y, -MIDDLE.z))
  .premultiply(new THREE.Matrix4().makeScale(0.93, 0.9, 0.9))
  .premultiply(new THREE.Matrix4().makeTranslation(MIDDLE.x, MIDDLE.y, MIDDLE.z - 0.003));
const placed = (names) => brainPoints(names).map((v) => v.applyMatrix4(fit));

/* ---------- meshes ---------- */
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
function add(name, pos, nor, idx) {
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
  prim.setIndices(acc(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  console.log(name.padEnd(16), String(idx.length / 3).padStart(7), 'triangles');
}
function anatomy(name, parts, keep) {
  const pos = [], nor = [], idx = [];
  for (const p of parts) {
    const m = read(p);
    let indices = m.indices;
    if (keep < 1 && indices.length > 600) [indices] = MeshoptSimplifier.simplify(indices, m.positions, 3, Math.max(600, Math.floor((indices.length * keep) / 3) * 3), 0.01);
    const remap = new Map();
    for (const v of indices) {
      let k = remap.get(v);
      if (k === undefined) {
        k = pos.length / 3; remap.set(v, k);
        pos.push(m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]);
        nor.push(m.normals[v * 3], m.normals[v * 3 + 1], m.normals[v * 3 + 2]);
      }
      idx.push(k);
    }
  }
  // A school figure: the front of the pelvis is drawn smooth.
  if (name === 'skin') smoothPelvis(pos, nor, idx);
  add(name, pos, nor, idx);
}
anatomy('skin', named('Skin'), 1);
anatomy('skull', every((n) => /^(Frontal bone|Occipital bone|Sphenoid bone|Ethmoid|Mandible|Vomer|(Left|Right) (parietal|temporal|zygomatic|nasal|palatine) bone|(Left|Right) maxilla)$/.test(n)), 0.7);
const VERTEBRA = /^(Atlas|Axis|.* (cervical|thoracic|lumbar) vertebra)$/;
anatomy('backbone', every((n, p) => p.system === 'skeletal' && (VERTEBRA.test(n) || n.startsWith('Intervertebral disk') || n === 'Sacrum')), 0.6);
anatomy('bones', every((n, p) => p.system === 'skeletal' && / rib$|clavicle|scapula|hip bone|sternum|Manubrium|humerus|radius$|ulna$|femur|tibia$|fibula$|patella|metacarpal|metatarsal|phalanx|talus|calcaneus/i.test(n)), 0.25);
// Real small nerves from the data: those of the eyes, which come from the brain.
anatomy('eye-nerves', every((n, p) => p.system === 'nervous' && / nerve$/.test(n)), 1);

/* ---------- drawn: spinal cord and nerves ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** A soft tube along points, thinning from r0 to r1. */
function tube(out, way, r0, r1, sides = 7) {
  const curve = new THREE.CatmullRomCurve3(way, false, 'centripetal');
  const steps = Math.max(6, Math.round(curve.getLength() / 0.008));
  const frames = curve.computeFrenetFrames(steps, false), base = out.pos.length / 3;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      out.pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); out.nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) {
    const a = base + i * sides + j, b = base + i * sides + ((j + 1) % sides), c = a + sides, d = b + sides;
    out.idx.push(a, b, c, b, d, c);
  }
}
const mesh = () => ({ pos: [], nor: [], idx: [] });
const done = (name, m) => add(name, m.pos, m.nor, m.idx);

/** The hole of a vertebra: along a front-to-back line in the middle, the gap between the body and the arch. */
function canal(part) {
  const m = read(part), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.positions, 3)); g.setIndex(new THREE.BufferAttribute(m.indices, 1));
  const target = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  g.computeBoundingBox();
  const box = g.boundingBox, ray = new THREE.Raycaster(), found = [];
  for (let k = 1; k < 24; k++) {
    const y = box.min.y + ((box.max.y - box.min.y) * k) / 24;
    ray.set(V(0.0004, y, box.max.z + 0.05), V(0, 0, -1));
    const z = ray.intersectObject(target).map((h) => h.point.z).filter((v, i, a) => !i || a[i - 1] - v > 0.0008);
    // From the front: body front, body back | canal | arch front, arch back.
    if (z.length === 4 && z[1] - z[2] > 0.008 && z[1] - z[2] < 0.032) found.push({ y, z: (z[1] + z[2]) / 2 });
  }
  const mid = (list) => list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const c = centre(points([part]));
  return found.length ? V(0, c.y, mid(found.map((f) => f.z))) : null;
}
const ORDER = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
const LEVELS = ['Atlas', 'Axis', ...ORDER.slice(2, 7).map((o) => `${o} cervical vertebra`), ...ORDER.map((o) => `${o} thoracic vertebra`), ...ORDER.slice(0, 5).map((o) => `${o} lumbar vertebra`)];
const raw = LEVELS.map((n) => canal(named(n)[0]));
console.log('canal found in', raw.filter(Boolean).length, 'of', LEVELS.length, 'vertebrae');
/** Where the hole could not be measured, it lies between its neighbours. */
const way = raw.map((v, i) => {
  if (v) return v;
  const below = raw.slice(0, i).findLastIndex(Boolean), above = raw.findIndex((w, j) => j > i && w);
  const c = centre(points(named(LEVELS[i])));
  if (below < 0) return V(0, c.y, raw[above].z);
  if (above < 0) return V(0, c.y, raw[below].z);
  return V(0, c.y, raw[below].z + ((raw[above].z - raw[below].z) * (i - below)) / (above - below));
});
// Smooth out measuring jitter.
const smooth = way.map((v, i) => V(0, v.y, i && i < way.length - 1 ? (way[i - 1].z + 2 * v.z + way[i + 1].z) / 4 : v.z));

const medulla = placed(['medulla-oblongata']);
const low = Math.min(...medulla.map((v) => v.y));
const foot = mean(medulla.filter((v) => v.y < low + 0.006));
const cord = mesh();
const end = LEVELS.indexOf('First lumbar vertebra');
const top = smooth.findIndex((v) => v.y < foot.y - 0.008);
tube(cord, [foot.clone().add(V(0, 0.006, 0)), ...smooth.slice(top, end + 1)], 0.0062, 0.0045, 12);
tube(cord, [smooth[end], smooth[end].clone().add(V(0, -0.02, 0))], 0.0045, 0.0012, 10);
done('spinal-cord', cord);

const nerves = mesh();
const sacrum = points(named('Sacrum'));
const sacralAt = (y) => { const near = sacrum.filter((v) => Math.abs(v.y - y) < 0.008 && Math.abs(v.x) < 0.012); return V(0, y, near.length ? mean(near).z - 0.004 : -0.075); };
// Strands below the end of the cord, running down inside the lower backbone.
for (const x of [-0.006, -0.003, 0, 0.003, 0.006]) {
  tube(nerves, [smooth[end].clone().add(V(x * 0.4, -0.012, 0)), ...smooth.slice(end + 1).map((v) => v.clone().add(V(x, 0, 0))), sacralAt(0.96).add(V(x * 1.4, 0, 0)), sacralAt(0.92).add(V(x * 2, 0, 0))], 0.0013, 0.001, 5);
}
for (const [side, s] of [['Left', 1], ['Right', -1]]) {
  /** Middle of a bone at a height. */
  const bone = (name) => {
    const all = points(named(name)), ys = all.map((v) => v.y), lo = Math.min(...ys), hi = Math.max(...ys);
    return { lo, hi, at: (t, dx = 0, dz = 0) => { const y = hi - (hi - lo) * t, near = all.filter((v) => Math.abs(v.y - y) < (hi - lo) * 0.06); const c = mean(near.length ? near : all); return V(c.x + dx * s, y, c.z + dz); } };
  };
  const root = (i, dy = -0.008) => smooth[i].clone().add(V(0.004 * s, dy, 0));
  const exit = (i, out = 0.026, drop = 0.016) => smooth[i].clone().add(V(out * s, -drop, 0.006));
  // Short branches from every level of the backbone.
  LEVELS.forEach((_, i) => {
    if (i < 1) return;
    tube(nerves, [root(i, 0), root(i).add(V(0.011 * s, -0.003, 0.001)), exit(i, 0.025, 0.014)], 0.0021, 0.0016, 6);
  });
  // Neck.
  for (const i of [1, 2, 3]) tube(nerves, [exit(i), exit(i).add(V(0.022 * s, -0.025, 0.012)), V(0.075 * s, smooth[i].y - 0.07, -0.01)], 0.0014, 0.0007, 5);
  // Chest and belly wall: under each rib, from the back round to the front.
  ORDER.forEach((o, k) => {
    const i = LEVELS.indexOf(`${o} thoracic vertebra`);
    const rib = points(named(`${side} ${o.toLowerCase()} rib`));
    const cz = -0.015, angle = (v) => Math.atan2(v.x * s, v.z - cz); // π at the back, 0 at the front
    const bins = [];
    for (let b = 0; b < 11; b++) {
      const near = rib.filter((v) => Math.floor(((Math.PI - angle(v)) / Math.PI) * 11) === b && v.x * s > 0.012);
      if (near.length > 3) bins.push(mean(near).add(V(0, -0.007, 0)));
    }
    if (bins.length < 2) return;
    const last = bins.at(-1), ahead = k > 5 ? [V(last.x * 0.6, last.y - 0.02 - (k - 6) * 0.006, last.z + 0.025)] : [];
    tube(nerves, [exit(i, 0.025, 0.014), ...bins, ...ahead], 0.0016, 0.0007, 5);
  });
  // Arm: the lower neck nerves join under the collar bone, then run down beside the arm bones.
  const arm = bone(`${side} humerus`), radius = bone(`${side} radius`), ulna = bone(`${side} ulna`);
  const shoulder = arm.at(0.12, -0.03, 0.004);
  const join = V(0.085 * s, shoulder.y + 0.03, -0.018);
  for (const name of ['Fifth cervical vertebra', 'Sixth cervical vertebra', 'Seventh cervical vertebra', 'First thoracic vertebra']) {
    const i = LEVELS.indexOf(name);
    tube(nerves, [exit(i), exit(i).lerp(join, 0.5).add(V(0, -0.006, 0.004)), join], 0.0022, 0.0024, 6);
  }
  tube(nerves, [join, shoulder, arm.at(0.45, -0.017, 0.012), arm.at(0.75, -0.016, 0.014), arm.at(0.97, -0.006, 0.026)], 0.0034, 0.0025, 7);
  tube(nerves, [join, shoulder.clone().add(V(0, 0, -0.014)), arm.at(0.42, 0.004, -0.019), arm.at(0.72, 0.022, -0.006), arm.at(0.96, 0.02, 0.012), radius.at(0.35, 0.006, 0.01), radius.at(0.96, 0.004, 0.012)], 0.0026, 0.0012, 6);
  tube(nerves, [shoulder, arm.at(0.6, -0.025, -0.004), arm.at(0.97, -0.022, -0.012), ulna.at(0.3, -0.009, 0.006), ulna.at(0.97, -0.004, 0.012)], 0.0022, 0.0012, 6);
  const elbow = arm.at(0.97, -0.006, 0.026);
  const wrist = radius.at(0.97, -0.012, 0.016);
  tube(nerves, [elbow, radius.at(0.35, -0.012, 0.012), radius.at(0.7, -0.012, 0.014), wrist], 0.0025, 0.0016, 6);
  // Fingers and toes: from the wrist or ankle along each long bone to the tip beyond it.
  const digits = (start, longBones, tipTest, front, lift) => {
    const tips = every((n, p) => p.system === 'skeletal' && tipTest.test(n) && (centre(points([p])).x * s > 0));
    longBones.forEach((bonePart) => {
      const m = centre(points([bonePart]));
      const own = tips.map((p) => centre(points([p]))).sort((a, b) => Math.hypot(a.x - m.x, (front ? a.z - m.z : 0) * 0.2) - Math.hypot(b.x - m.x, (front ? b.z - m.z : 0) * 0.2)).slice(0, 2);
      const tip = own.sort((a, b) => b.distanceTo(m) - a.distanceTo(m))[0];
      tube(nerves, [start, m.clone().add(lift), tip.clone().add(lift)], 0.0012, 0.0005, 5);
    });
  };
  digits(wrist, every((n, p) => /metacarpal/i.test(n) && centre(points([p])).x * s > 0), /(distal|middle) phalanx.*(finger|thumb)|(finger|thumb).*phalanx/i, false, V(0, 0, 0.007));
  // Front of the thigh.
  const femur = bone(`${side} femur`), tibia = bone(`${side} tibia`), fibula = bone(`${side} fibula`);
  const groin = V(0.082 * s, 0.9, 0.012);
  for (const name of ['Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra']) {
    const i = LEVELS.indexOf(name);
    tube(nerves, [exit(i), V(0.05 * s, smooth[i].y - 0.07, -0.015), groin], 0.0025, 0.0028, 6);
  }
  tube(nerves, [groin, femur.at(0.22, -0.016, 0.034), femur.at(0.5, -0.018, 0.028)], 0.0032, 0.0016, 6);
  tube(nerves, [femur.at(0.22, -0.016, 0.034), femur.at(0.65, -0.026, 0.008), tibia.at(0.1, -0.026, 0), tibia.at(0.55, -0.02, 0.006), tibia.at(0.97, -0.018, 0.008)], 0.0018, 0.001, 6);
  // The thickest nerve of the body: from the lowest levels, down the back of the thigh.
  const buttock = V(0.082 * s, 0.875, -0.07);
  const sources = [smooth[LEVELS.indexOf('Fourth lumbar vertebra')], smooth[LEVELS.indexOf('Fifth lumbar vertebra')], sacralAt(0.97), sacralAt(0.94)];
  sources.forEach((v) => tube(nerves, [v.clone().add(V(0.012 * s, -0.01, 0)), V(0.048 * s, v.y - 0.04, -0.068), buttock], 0.0028, 0.0038, 6));
  const knee = femur.at(0.9, 0, -0.034);
  tube(nerves, [buttock, femur.at(0.12, -0.012, -0.032), femur.at(0.45, 0, -0.032), femur.at(0.75, 0, -0.034), knee], 0.0052, 0.0035, 8);
  const ankle = tibia.at(0.98, -0.006, -0.02);
  tube(nerves, [knee, tibia.at(0.12, 0.006, -0.032), tibia.at(0.5, 0.008, -0.03), ankle], 0.0032, 0.0018, 7);
  tube(nerves, [knee, fibula.at(0.06, 0.012, -0.008), fibula.at(0.3, 0.006, 0.018), fibula.at(0.97, -0.004, 0.02)], 0.0024, 0.001, 6);
  digits(ankle, every((n, p) => /metatarsal/i.test(n) && centre(points([p])).x * s > 0), /phalanx.*toe|toe.*phalanx/i, true, V(0, -0.004, 0));
}
done('nerves', nerves);

// Nerves that start in the brain: one drawn long nerve on each side, down into the chest and belly.
const long = mesh();
for (const s of [1, -1]) {
  const start = mean(medulla.filter((v) => v.x * s > 0.006));
  const at = (name, x, z) => { const v = smooth[LEVELS.indexOf(name)]; return V(x * s, v.y, v.z + z); };
  tube(long, [start, at('Axis', 0.022, 0.03), at('Fifth cervical vertebra', 0.024, 0.035), at('First thoracic vertebra', 0.022, 0.04), at('Fifth thoracic vertebra', 0.02, 0.052), at('Tenth thoracic vertebra', 0.012, 0.062), at('First lumbar vertebra', 0.014, 0.058)], 0.0018, 0.0008, 6);
}
done('long-nerves', long);

const out = path.join(here, 'public', 'models', 'body.glb');
await new NodeIO().write(out, doc);
const round = (v) => Math.round(v * 1e6) / 1e6;
fs.writeFileSync(path.join(here, 'body-fit.json'), JSON.stringify({ brain: fit.elements.map(round), rmsMm: Math.round(rms * 10000) / 10, cordTop: foot.toArray().map(round), cordEnd: smooth[end].toArray().map(round) }) + '\n');
const bytes = fs.readFileSync(out);
console.log(bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
console.log('atlas sha256', crypto.createHash('sha256').update(atlasBytes).digest('hex'));
