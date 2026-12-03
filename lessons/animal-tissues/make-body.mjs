/**
 * Builds public/models/body.glb: a see-through human figure with the organs used to show where each
 * tissue is, from the BodyParts3D 4.0 data (CC BY 4.0) as converted by Human Atlas.
 * The data has no spinal cord, body nerves or fat, so none are drawn.
 *
 *   node lessons/animal-tissues/make-body.mjs <human-atlas>/public/models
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

const found = (system, test) => atlas.parts.filter((p) => p.system === system && (!test || test.test(p.name)));
const byId = (...ids) => ids.map((id) => atlas.parts.find((p) => p.id === id) ?? (() => { throw new Error(`no part ${id}`); })());
const CARTILAGE = /cartilage|intervertebral dis/i;
/** node name -> elements, and the share of triangles kept. */
const NODES = {
  skin: { parts: byId("FJ2810"), keep: 1 },
  bones: { parts: atlas.parts.filter((p) => p.system === "skeletal" && !CARTILAGE.test(p.name) && !/tooth/i.test(p.name)), keep: 0.22, error: 0.025 },
  cartilage: { parts: atlas.parts.filter((p) => ["skeletal", "respiratory"].includes(p.system) && CARTILAGE.test(p.name)), keep: 0.7, error: 0.01 },
  tendons: { parts: found("connective", /calcaneal tendon/i), keep: 1 },
  // Left out: the sheets between the ribs (deep and very detailed) and the muscles of the head, where this data
  // has only some of them. Thin sheets tear if thinned far, so the error allowed here is small.
  muscles: { parts: atlas.parts.filter((p) => p.system === "muscular" && !/intercostal/i.test(p.name) && (p.bounds[0][1] + p.bounds[1][1]) / 2 < 1.52), keep: 0.15, error: 0.006 },
  heart: { parts: byId("FJ2428", "FJ2438", "FJ2439"), keep: 1 },
  vessels: { parts: found("arterial"), keep: 0.12, error: 0.1 },
  veins: { parts: found("venous"), keep: 0.12, error: 0.1 },
  stomach: { parts: byId("FJ2563", "FJ2564"), keep: 1 },
  intestines: { parts: found("digestive", /colon|duodenum|ileum|jejunum|rectum|appendix|c(a)?ecum|ileoc|taenia/i), keep: 0.8 },
  brain: { parts: found("nervous", /gyrus|lobe|lobule|insula|cerebellum|pons|medulla oblongata|midbrain|white matter|corpus callosum/i), keep: 0.4, error: 0.05 },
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
    // Corners that share a place are joined first, so that the mesh can be simplified across them.
    const first = new Map();
    const same = Uint32Array.from({ length: m.positions.length / 3 }, (_, v) => {
      const key = `${m.positions[v * 3]},${m.positions[v * 3 + 1]},${m.positions[v * 3 + 2]}`;
      return first.get(key) ?? first.set(key, v).get(key);
    });
    let indices = name === 'skin' ? m.indices : m.indices.map((v) => same[v]);
    if (spec.keep < 1 && indices.length > 90) {
      const target = Math.max(60, Math.floor((indices.length * spec.keep) / 3) * 3);
      const whole = indices;
      [indices] = MeshoptSimplifier.simplify(whole, m.positions, 3, target, spec.error ?? 0.006);
    }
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
  // Other normals are worked out in the browser, which halves what must be downloaded.
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3'));
  if (name === 'skin') prim.setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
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
