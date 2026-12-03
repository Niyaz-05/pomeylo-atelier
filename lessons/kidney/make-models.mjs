/**
 * Builds the lesson's two 3D files. It only reads files that are already on this computer.
 *
 *   node lessons/kidney/make-models.mjs <human-atlas>/public/models
 *
 * public/models/body.glb: a see-through human figure with its urinary system, large blood vessels and lower
 * backbone, from the BodyParts3D 4.0 data (CC BY 4.0) as converted by Human Atlas.
 * public/models/kidney.glb: the left kidney of the kidney lab's model (see its ATTRIBUTION.md), with the
 * ureter cut short.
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
const report = (file) => {
  const bytes = fs.readFileSync(file);
  console.log(path.basename(file), bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
};

/* ---------- the body ---------- */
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
const named = (test) => atlas.parts.filter((p) => test.test(p.name));

/** node name → elements, the share of triangles kept, and which corners may stay. */
const NODES = {
  skin: { parts: byId('FJ2810') },
  'kidney-left': { parts: byId('FJ3145') },
  'kidney-right': { parts: byId('FJ3147') },
  ureters: { parts: byId('FJ3144', 'FJ3146') },
  bladder: { parts: byId('FJ3149') },
  // The source urethra is male. Only its first short piece below the bladder is kept.
  urethra: { parts: byId('FJ3148'), within: (y, z) => y > 0.838 && z < 0.012 },
  arteries: { parts: [...byId('FJ3427', 'FJ1932'), ...named(/(segmental branch|division|Trunk) of (left |right )?renal artery|^(Left|Right) renal artery$|^(Left|Right) common iliac artery$/i)], keep: 0.6, within: (y) => y < 1.27 },
  veins: { parts: [...byId('FJ3441', 'FJ3659'), ...named(/^(Left|Right) renal vein$|^(Left|Right) common iliac vein$/i)], keep: 0.6 },
  spine: { parts: byId('FJ3154', 'FJ3155', 'FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3165', 'FJ3168', 'FJ3209', 'FJ3210', 'FJ3211', 'FJ3212', 'FJ3214', 'FJ3215', 'FJ3216', 'FJ3217', 'FJ3393'), keep: 0.5 },
  'hips-ribs': { parts: byId('FJ3152', 'FJ3288', 'FJ3225', 'FJ3226', 'FJ3227', 'FJ3330', 'FJ3331', 'FJ3332'), keep: 0.7 },
};

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
for (const [name, spec] of Object.entries(NODES)) {
  const pos = [], nor = [], idx = [];
  for (const p of spec.parts) {
    const m = read(p);
    let indices = m.indices;
    if ((spec.keep ?? 1) < 1 && indices.length > 90) [indices] = MeshoptSimplifier.simplify(indices, m.positions, 3, Math.max(60, Math.floor((indices.length * spec.keep) / 3) * 3), 0.006);
    const remap = new Map();
    for (let t = 0; t < indices.length; t += 3) {
      const corners = [indices[t], indices[t + 1], indices[t + 2]];
      if (spec.within && !corners.every((v) => spec.within(m.positions[v * 3 + 1], m.positions[v * 3 + 2]))) continue;
      for (const v of corners) {
        let to = remap.get(v);
        if (to === undefined) {
          to = pos.length / 3; remap.set(v, to);
          pos.push(m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]);
          nor.push(m.normals[v * 3], m.normals[v * 3 + 1], m.normals[v * 3 + 2]);
        }
        idx.push(to);
      }
    }
  }
  if (!idx.length) throw new Error(`nothing left of ${name}`);
  // A school figure: the front of the pelvis is drawn smooth.
  if (name === 'skin') smoothPelvis(pos, nor, idx);
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
  prim.setIndices(acc(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  console.log(name.padEnd(14), String(spec.parts.length).padStart(3), 'elements', String(idx.length / 3).padStart(7), 'triangles');
}
const body = path.join(here, 'public', 'models', 'body.glb');
await new NodeIO().write(body, doc);
report(body);

/* ---------- the kidney ---------- */
const KEEP = ['kidney-capsule-left', 'renal-cortex-left', 'renal-columns-left', 'renal-pyramids-left', 'renal-papillae-left', 'minor-calyces-left', 'major-calyces-left', 'renal-pelvis-left', 'ureter-left', 'renal-artery-left', 'renal-vein-left', 'segmental-arteries-left'];
const io = new NodeIO();
const lab = await io.read(path.join(labs, 'kidney/public/models/kidney.glb'));
for (const node of lab.getRoot().listNodes()) {
  if (KEEP.includes(node.getName())) continue;
  const mesh = node.getMesh();
  node.dispose();
  if (mesh) { for (const p of mesh.listPrimitives()) { for (const a of [...p.listAttributes(), p.getIndices()]) a?.dispose(); p.dispose(); } mesh.dispose(); }
}
/** Drops the triangles of a part below a height, and the vertices nothing uses any more. */
function cut(name, lowest) {
  for (const prim of lab.getRoot().listNodes().find((n) => n.getName() === name).getMesh().listPrimitives()) {
    const position = prim.getAttribute('POSITION'), old = prim.getIndices().getArray();
    const used = new Map(), index = [], v = [0, 0, 0];
    for (let t = 0; t < old.length; t += 3) {
      const corners = [old[t], old[t + 1], old[t + 2]];
      if (!corners.every((i) => position.getElement(i, v)[1] > lowest)) continue;
      for (const i of corners) { if (!used.has(i)) used.set(i, used.size); index.push(used.get(i)); }
    }
    for (const semantic of prim.listSemantics()) {
      const a = prim.getAttribute(semantic), n = a.getElementSize(), data = a.getArray();
      const next = new data.constructor(used.size * n);
      for (const [from, to] of used) for (let k = 0; k < n; k++) next[to * n + k] = data[from * n + k];
      a.setArray(next);
    }
    prim.getIndices().setArray(new Uint16Array(index));
  }
}
cut('ureter-left', 0.035);
const kidney = path.join(here, 'public', 'models', 'kidney.glb');
await io.write(kidney, lab);
report(kidney);
