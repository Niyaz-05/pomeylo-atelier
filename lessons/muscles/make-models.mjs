/**
 * Builds public/models/body.glb (the muscle figure) and public/models/arm.glb (left upper arm) from the
 * muscular lab's muscles.glb and skeleton.glb (BodyParts3D 4.0, CC BY 4.0). Nothing is downloaded.
 * No skin is used. The pelvic floor and other small deep muscles are left out.
 *
 *   node lessons/muscles/make-models.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const labs = path.resolve(here, '../../..');
// It borrows the mesh library already installed for the skin lab.
const { MeshoptSimplifier } = await import(pathToFileURL(path.join(labs, 'skin/node_modules/meshoptimizer/index.js')).href);
await MeshoptSimplifier.ready;

const SIZES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function read(file) {
  const g = fs.readFileSync(file), n = g.readUInt32LE(12);
  const json = JSON.parse(g.subarray(20, 20 + n).toString()), bin = g.subarray(28 + n);
  const accessor = (i) => {
    const a = json.accessors[i], view = json.bufferViews[a.bufferView], T = SIZES[a.componentType], w = WIDTH[a.type];
    const stride = view.byteStride ?? w * T.BYTES_PER_ELEMENT, start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new T(a.count * w);
    for (let k = 0; k < a.count; k++) {
      const at = bin.byteOffset + start + k * stride;
      out.set(new T(bin.buffer.slice(at, at + w * T.BYTES_PER_ELEMENT)), k * w);
    }
    return out;
  };
  const meshes = new Map();
  for (const node of json.nodes) {
    if (node.mesh === undefined) continue;
    if (node.matrix || node.translation || node.rotation || node.scale) throw new Error(`${file}: ${node.name} has a transform`);
    const parts = json.meshes[node.mesh].primitives.map((p) => ({
      pos: accessor(p.attributes.POSITION), tissue: accessor(p.attributes._TISSUE), idx: Uint32Array.from(accessor(p.indices)),
    }));
    meshes.set(node.name, merge(parts));
  }
  return meshes;
}
function merge(list) {
  const pos = [], tissue = [], idx = [];
  for (const m of list) {
    const base = pos.length / 3;
    for (const v of m.pos) pos.push(v);
    for (const v of m.tissue) tissue.push(v);
    for (const i of m.idx) idx.push(i + base);
  }
  return { pos: Float32Array.from(pos), tissue: Uint8Array.from(tissue), idx: Uint32Array.from(idx) };
}
/** Fewer triangles, and only the vertices still used. */
function thin(m, keep) {
  let idx = m.idx;
  if (keep < 1 && idx.length > 300) [idx] = MeshoptSimplifier.simplify(m.idx, m.pos, 3, Math.max(300, Math.floor((m.idx.length * keep) / 3) * 3), 0.02);
  const pos = [], tissue = [], out = [], map = new Map();
  for (const v of idx) {
    let to = map.get(v);
    if (to === undefined) { to = map.size; map.set(v, to); pos.push(...m.pos.subarray(v * 3, v * 3 + 3)); tissue.push(...m.tissue.subarray(v * 4, v * 4 + 4)); }
    out.push(to);
  }
  return { pos: Float32Array.from(pos), tissue: Uint8Array.from(tissue), idx: Uint32Array.from(out) };
}
function normals(m) {
  const n = new Float32Array(m.pos.length);
  for (let t = 0; t < m.idx.length; t += 3) {
    const [a, b, c] = [m.idx[t] * 3, m.idx[t + 1] * 3, m.idx[t + 2] * 3];
    const e = [0, 1, 2].map((k) => m.pos[b + k] - m.pos[a + k]), f = [0, 1, 2].map((k) => m.pos[c + k] - m.pos[a + k]);
    const face = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) n[v + k] += face[k];
  }
  const out = new Int8Array((m.pos.length / 3) * 4);
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    for (let k = 0; k < 3; k++) out[(i / 3) * 4 + k] = Math.round((n[i + k] / l) * 127);
  }
  return out;
}
function write(name, nodes) {
  const parts = [], gltf = { asset: { version: '2.0', generator: 'atelier muscles make-models' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] };
  let length = 0;
  const add = (array, type, componentType, count, extra = {}, stride) => {
    const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)]);
    gltf.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, ...(stride && { byteStride: stride }) });
    gltf.accessors.push({ bufferView: gltf.bufferViews.length - 1, componentType, count, type, ...extra });
    parts.push(padded); length += padded.length;
    return gltf.accessors.length - 1;
  };
  let triangles = 0;
  for (const [node, m] of Object.entries(nodes)) {
    const count = m.pos.length / 3;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    m.pos.forEach((v, i) => { min[i % 3] = Math.min(min[i % 3], v); max[i % 3] = Math.max(max[i % 3], v); });
    const attributes = {
      POSITION: add(m.pos, 'VEC3', 5126, count, { min, max }),
      NORMAL: add(normals(m), 'VEC3', 5120, count, { normalized: true }, 4),
      _TISSUE: add(m.tissue, 'VEC4', 5121, count, { normalized: true }),
    };
    const short = count < 65535;
    const indices = add(short ? Uint16Array.from(m.idx) : m.idx, 'SCALAR', short ? 5123 : 5125, m.idx.length);
    gltf.meshes.push({ name: node, primitives: [{ attributes, indices }] });
    gltf.scenes[0].nodes.push(gltf.nodes.length);
    gltf.nodes.push({ name: node, mesh: gltf.meshes.length - 1 });
    triangles += m.idx.length / 3;
  }
  gltf.buffers.push({ byteLength: length });
  let text = Buffer.from(JSON.stringify(gltf));
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const head = (n, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(n, 0); b.write(type, 4, 'latin1'); return b; };
  const start = Buffer.alloc(12); start.write('glTF'); start.writeUInt32LE(2, 4); start.writeUInt32LE(28 + text.length + length, 8);
  const glb = Buffer.concat([start, head(text.length, 'JSON'), text, head(length, 'BIN\0'), ...parts]);
  fs.writeFileSync(path.join(here, 'public/models', name), glb);
  console.log(name, triangles, 'triangles;', glb.length, 'bytes; sha256', crypto.createHash('sha256').update(glb).digest('hex'));
}

const muscles = read(path.join(labs, 'muscular/public/models/muscles.glb'));
const skeleton = read(path.join(labs, 'muscular/public/models/skeleton.glb'));

/* ---- the figure ---- */
const LEFT_OUT = /rectus$|-rectus-(left|right)$|inferior-oblique|superior-oblique|palpebrae|levator-ani|coccygeus|arytenoid|cricothyroid|vocalis|aryepiglot|veli-palatini|glossus|rotator-|intertransvers|interspinal|levatores|digastric/;
const GROUPS = {
  face: /orbicularis|occipitofrontalis|masseter|temporalis|zygomaticus|buccinator|platysma|sternocleidomastoid/,
  shoulder: /^deltoid/, chest: /^pectoralis-major/, biceps: /^biceps-brachii/, triceps: /^triceps-brachii/,
  belly: /^rectus-abdominis|^external-oblique|^linea-alba/, back: /^trapezius|^latissimus/,
  'thigh-front': /^rectus-femoris|^vastus|^sartorius/, 'thigh-back': /^biceps-femoris|^semimembranosus|^semitendinosus/,
  calf: /^gastrocnemius|^soleus/, tendon: /^calcaneal-tendon/, diaphragm: /^diaphragm/,
};
const grouped = {};
for (const [name, m] of muscles) {
  const group = Object.keys(GROUPS).find((g) => GROUPS[g].test(name)) ?? (LEFT_OUT.test(name) ? null : 'other');
  if (group) (grouped[group] ??= []).push(m);
}
const notBone = /female|menisci|^acl|^pcl|anterolateral|ligament|membrane|gingiva/;
const body = Object.fromEntries(Object.entries(grouped).map(([g, list]) => [g, thin(merge(list), g === 'other' ? 0.42 : g === 'face' ? 0.5 : 0.65)]));
body.bones = thin(merge([...skeleton].filter(([n]) => !notBone.test(n)).map(([, m]) => thin(m, 0.16))), 1);
write('body.glb', body);

/* ---- the left upper arm, forearm and hand ---- */
const get = (map, name) => map.get(name) ?? (() => { throw new Error(`no node ${name}`); })();
const middle = (m, k) => { let s = 0; for (let i = k; i < m.pos.length; i += 3) s += m.pos[i]; return s / (m.pos.length / 3); };
const hand = [...skeleton].filter(([n, m]) => !notBone.test(n) && middle(m, 0) > 0.19 && middle(m, 1) < 0.04 && middle(m, 1) > -0.2).map(([, m]) => m);
const heads = (...names) => merge(names.map((n) => get(muscles, `${n}-left`)));
write('arm.glb', {
  shoulder: merge([get(skeleton, 'scapula-left'), get(skeleton, 'clavicle-left')]),
  humerus: get(skeleton, 'humerus-left'),
  forearm: merge([get(skeleton, 'radius-left'), get(skeleton, 'ulna-left'), ...hand.map((m) => thin(m, 0.6))]),
  biceps: heads('biceps-brachii-long-head', 'biceps-brachii-short-head'),
  brachialis: heads('brachialis'),
  triceps: heads('triceps-brachii-long-head', 'triceps-brachii-lateral-head', 'triceps-brachii-medial-head'),
});
