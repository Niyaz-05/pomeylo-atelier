/**
 * Builds public/models/body.glb: a see-through figure with its hormone glands and some organs round them,
 * from BodyParts3D 4.0 (CC BY 4.0) as converted by Human Atlas, plus the thyroid from the endocrine lab's
 * model (modelled to textbook size there; see ..\endocrine\public\ATTRIBUTION.md), fitted onto this
 * body's thyroid cartilage. No reproductive organs are included. The data has no whole liver, so none is shown.
 *
 *   node lessons/hormones/make-body.mjs <human-atlas>/public/models
 *
 * It borrows the mesh libraries already installed for the heart and skin labs.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { smoothPelvis } from '../../tools/anatomy/smooth-pelvis.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const labs = path.resolve(here, '../../..');
const load = (file) => import(pathToFileURL(path.join(labs, file)).href);
const { Document, NodeIO } = await load('heart/node_modules/@gltf-transform/core/dist/index.js');
const { MeshoptSimplifier } = await load('skin/node_modules/meshoptimizer/index.js');
await MeshoptSimplifier.ready;

const dir = process.argv[2];
if (!dir) throw new Error('give the folder that holds atlas.json');
const atlas = JSON.parse(fs.readFileSync(path.join(dir, 'atlas.json')));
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
const byId = (...ids) => ids.map((id) => atlas.parts.find((p) => p.id === id) ?? (() => { throw new Error(`no part ${id}`); })());
const named = (system, test) => atlas.parts.filter((p) => p.system === system && test(p.name));
const NODES = {
  skin: { parts: byId('FJ2810'), keep: 1 },
  pituitary: { parts: byId('FJ1796'), keep: 1 },
  hypothalamus: { parts: byId('FJ1760', 'FJ1808'), keep: 1 },
  pineal: { parts: byId('FJ1795'), keep: 1 },
  thymus: { parts: byId('FJ3150', 'FJ3151'), keep: 1 },
  pancreas: { parts: byId('FJ1895'), keep: 1 },
  'adrenal-left': { parts: byId('FJ3129'), keep: 1 },
  'adrenal-right': { parts: byId('FJ3130'), keep: 1 },
  kidneys: { parts: byId('FJ3145', 'FJ3147'), keep: 1 },
  heart: { parts: byId('FJ2428', 'FJ2438', 'FJ2439', 'FJ2422', 'FJ2423', 'FJ2424', 'FJ2425'), keep: 0.6 },
  stomach: { parts: byId('FJ2564'), keep: 1 },
  airways: { parts: byId('FJ2541', 'FJ2808'), keep: 1 },
  arteries: { parts: named('arterial', (n) => !/pulmonary/i.test(n)), keep: 0.12, error: 0.03 },
  veins: { parts: named('venous', (n) => !/pulmonary/i.test(n)), keep: 0.12, error: 0.03 },
  bones: { parts: named('skeletal', (n) => /vertebra|\brib\b|sternum|hip bone|sacrum|clavicle|frontal bone|parietal bone|occipital bone|temporal bone|mandible|maxilla/i.test(n)), keep: 0.2, error: 0.02 },
};

const meshes = {};
for (const [name, spec] of Object.entries(NODES)) {
  if (!spec.parts.length) throw new Error(`no elements for ${name}`);
  const pos = [], nor = [], idx = [];
  for (const p of spec.parts) {
    const m = read(p);
    let indices = m.indices;
    if (spec.keep < 1 && indices.length > 90) [indices] = MeshoptSimplifier.simplify(indices, m.positions, 3, Math.max(60, Math.floor((indices.length * spec.keep) / 3) * 3), spec.error ?? 0.006);
    const remap = new Map();
    for (const v of indices) {
      let to = remap.get(v);
      if (to === undefined) {
        to = pos.length / 3; remap.set(v, to);
        pos.push(m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]);
        nor.push(m.normals[v * 3], m.normals[v * 3 + 1], m.normals[v * 3 + 2]);
      }
      idx.push(to);
    }
  }
  // A school figure: the front of the pelvis is drawn smooth.
  if (name === 'skin') smoothPelvis(pos, nor, idx);
  meshes[name] = { pos, nor, idx };
}

// The thyroid: this data has no scan of it. Taken from the endocrine lab and fitted on the thyroid cartilage.
const lab = await new NodeIO().read(path.join(labs, 'endocrine/public/models/endocrine.glb'));
const labMesh = (name) => {
  const node = lab.getRoot().listNodes().find((n) => n.getName() === name);
  const prim = node.getMesh().listPrimitives()[0], m = node.getWorldMatrix();
  const a = prim.getAttribute('POSITION'), n = prim.getAttribute('NORMAL'), pos = [], nor = [], v = [0, 0, 0];
  for (let i = 0; i < a.getCount(); i++) {
    a.getElement(i, v);
    for (let k = 0; k < 3; k++) pos.push(m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2] + m[12 + k]);
    nor.push(...n.getElement(i, v));
  }
  return { pos, nor, idx: Array.from(prim.getIndices().getArray()) };
};
const box = (pos) => {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  pos.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
  return { mid: lo.map((v, k) => (v + hi[k]) / 2), size: hi.map((v, k) => v - lo[k]) };
};
const from = box(labMesh('thyroid-cartilage').pos), to = box(read(byId('FJ2808')[0]).positions);
const scale = (to.size[0] / from.size[0] + to.size[1] / from.size[1]) / 2;
const thyroid = { pos: [], nor: [], idx: [] };
for (const name of ['thyroid-lobe-left', 'thyroid-lobe-right', 'thyroid-isthmus']) {
  const m = labMesh(name), base = thyroid.pos.length / 3;
  m.pos.forEach((v, i) => thyroid.pos.push((v - from.mid[i % 3]) * scale + to.mid[i % 3]));
  thyroid.nor.push(...m.nor);
  thyroid.idx.push(...m.idx.map((i) => i + base));
}
meshes.thyroid = thyroid;
console.log('thyroid fit scale', scale.toFixed(3));

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
let total = 0;
for (const [name, { pos, nor, idx }] of Object.entries(meshes)) {
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3'));
  // Vessel and bone normals are worked out in the browser, which halves what must be downloaded.
  if (!['arteries', 'veins', 'bones'].includes(name)) prim.setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
  prim.setIndices(acc(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  total += idx.length / 3;
}
const out = path.join(here, 'public', 'models', 'body.glb');
await new NodeIO().write(out, doc);
const bytes = fs.readFileSync(out);
console.log('total', total, 'triangles;', bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
