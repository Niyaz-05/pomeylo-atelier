/**
 * public/models/skeleton.glb: the skeleton lab's model, made smaller for school use.
 *   node lessons/skeleton/make-skeleton.mjs
 * Left out: the second (female) pelvis, spongy bone, voice-box and nose cartilages, and the ligaments and
 * membranes. Normals are stored in one byte per number. Positions and triangles are unchanged.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const { NodeIO } = await import(pathToFileURL(path.resolve(here, '../../../heart/node_modules/@gltf-transform/core/dist/index.js')).href);
const io = new NodeIO();
const doc = await io.read(path.resolve(here, '../../../skeletal/public/models/skeleton.glb'));

const OUT = /^female-|ligament|membrane|^menisci|^acl-|^pcl-|alar-cartilage|cricoid|thyroid|arytenoid|corniculate|cuneiform-cartilage/;
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh();
  if (!OUT.test(node.getName())) continue;
  for (const prim of mesh.listPrimitives()) {
    for (const a of [...prim.listAttributes(), prim.getIndices()]) a.dispose();
    prim.dispose();
  }
  mesh.dispose();
  node.dispose();
}
for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
  const normal = prim.getAttribute('NORMAL');
  normal.setArray(Int8Array.from(normal.getArray(), (v) => Math.round(v * 127))).setNormalized(true);
}
// Byte-sized normals are allowed by KHR_mesh_quantization, which is named in the file's header.
const glb = Buffer.from(await io.writeBinary(doc));
const length = glb.readUInt32LE(12), json = JSON.parse(glb.subarray(20, 20 + length).toString());
json.extensionsUsed = json.extensionsRequired = ['KHR_mesh_quantization'];
let text = JSON.stringify(json);
text += ' '.repeat((4 - (text.length % 4)) % 4);
const head = Buffer.from(glb.subarray(0, 20)), rest = glb.subarray(20 + length);
head.writeUInt32LE(20 + text.length + rest.length, 8);
head.writeUInt32LE(text.length, 12);
fs.writeFileSync(path.join(here, 'public/models/skeleton.glb'), Buffer.concat([head, Buffer.from(text), rest]));
