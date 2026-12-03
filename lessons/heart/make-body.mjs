/**
 * Builds public/models/body.glb: a see-through human figure with its heart, airways, kidneys, arteries
 * and veins, from the BodyParts3D 4.0 data (CC BY 4.0) as converted by Human Atlas.
 *
 *   node lessons/heart/make-body.mjs <human-atlas>/public/models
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

const named = (system, test) => atlas.parts.filter((p) => p.system === system && test(p.name));
const byId = (...ids) => ids.map((id) => atlas.parts.find((p) => p.id === id) ?? (() => { throw new Error(`no part ${id}`); })());
const pulmonary = (n) => /pulmonary/i.test(n);
/** node name → elements, and the share of triangles kept. */
const NODES = {
  skin: { parts: byId('FJ2810'), keep: 1 },
  'heart-wall': { parts: byId('FJ2428', 'FJ2438', 'FJ2439'), keep: 1 },
  'right-atrium': { parts: byId('FJ2424'), keep: 1 },
  'right-ventricle': { parts: byId('FJ2423'), keep: 1 },
  'left-atrium': { parts: byId('FJ2425'), keep: 1 },
  'left-ventricle': { parts: byId('FJ2422'), keep: 1 },
  arteries: { parts: named('arterial', (n) => !pulmonary(n)), keep: 0.2, error: 0.02 },
  veins: { parts: named('venous', (n) => !pulmonary(n)), keep: 0.2, error: 0.02 },
  'pulmonary-arteries': { parts: named('arterial', pulmonary), keep: 0.8 },
  'pulmonary-veins': { parts: named('venous', pulmonary), keep: 0.8 },
  airways: { parts: atlas.parts.filter((p) => p.system === 'respiratory' && /bronch|trachea/i.test(p.name)), keep: 0.5 },
  kidneys: { parts: byId('FJ3145', 'FJ3147'), keep: 1 },
};

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
let total = 0;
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
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  // Vessel and airway normals are worked out in the browser, which halves what must be downloaded.
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3'));
  if (!['arteries', 'veins', 'airways'].includes(name)) prim.setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
  prim.setIndices(acc(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  total += idx.length / 3;
  console.log(name.padEnd(20), String(spec.parts.length).padStart(4), 'elements', String(idx.length / 3).padStart(7), 'triangles');
}
const out = path.join(here, 'public', 'models', 'body.glb');
await new NodeIO().write(out, doc);
const bytes = fs.readFileSync(out);
console.log('total', total, 'triangles;', bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
console.log('atlas sha256', crypto.createHash('sha256').update(atlasBytes).digest('hex'));
