/**
 * Builds public/models/arm.glb (upper body, arm nerves, spinal cord, brain and the upper-arm muscle that bends
 * the elbow) from files already in the project. Nothing is downloaded.
 *
 *   node lessons/neuron/make-arm.mjs
 *
 * - Skin, skull, backbone, bones, spinal cord and nerves: the Brain lesson's body.glb (BodyParts3D 4.0;
 *   its front of pelvis already went through tools/anatomy/smooth-pelvis.mjs). The pelvis is cut away here anyway.
 * - Biceps and brachialis: the muscular lab (BodyParts3D 4.0).
 * - Brain: the Brain lesson's brain.glb (HuBMAP), placed with that lesson's body-fit.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const atelier = path.resolve(here, '../..');
const labs = path.resolve(atelier, '..');
const SIZES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
/** Every mesh of a plain (uncompressed) GLB, by node name. */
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
    const prims = json.meshes[node.mesh].primitives.map((p) => ({
      pos: Array.from(accessor(p.attributes.POSITION)),
      tissue: p.attributes._TISSUE === undefined ? null : Array.from(accessor(p.attributes._TISSUE)),
      idx: Array.from(accessor(p.indices)),
    }));
    meshes.set(node.name, merge(prims));
  }
  return meshes;
}
function merge(list) {
  const pos = [], tissue = [], idx = [];
  const baked = list.every((m) => m.tissue);
  for (const m of list) {
    const base = pos.length / 3;
    for (const v of m.pos) pos.push(v);
    if (baked) for (const v of m.tissue) tissue.push(v);
    for (const i of m.idx) idx.push(i + base);
  }
  return { pos, tissue: baked ? tissue : null, idx };
}
const pick = (meshes, names) => merge(names.map((n) => meshes.get(n) ?? (() => { throw new Error(`no node ${n}`); })()));
const where = (meshes, test) => pick(meshes, [...meshes.keys()].filter(test));
const move = (m, f) => {
  const pos = m.pos.slice();
  for (let i = 0; i < pos.length; i += 3) [pos[i], pos[i + 1], pos[i + 2]] = f(m.pos[i], m.pos[i + 1], m.pos[i + 2]);
  return { ...m, pos };
};


const body = read(path.join(atelier, 'lessons/brain/public/models/body.glb'));
const brain = read(path.join(atelier, 'lessons/brain/public/models/brain.glb'));
const muscles = read(path.join(labs, 'muscular/public/models/muscles.glb'));
const fit = JSON.parse(fs.readFileSync(path.join(atelier, 'lessons/brain/body-fit.json'))).brain; // column-major 4x4

function cut(m, keep) {
  const idx = [], pos = [], remap = new Map();
  for (let t = 0; t < m.idx.length; t += 3) {
    const tri = m.idx.slice(t, t + 3);
    if (!tri.every((v) => keep(...m.pos.slice(v * 3, v * 3 + 3)))) continue;
    for (const v of tri) {
      if (!remap.has(v)) { remap.set(v, pos.length / 3); pos.push(...m.pos.slice(v * 3, v * 3 + 3)); }
      idx.push(remap.get(v));
    }
  }
  return { pos, idx, tissue: null };
}
/** The upper body and both whole arms; nothing of the pelvis or legs. */
const upper = (x, y) => y > 1.05 || (Math.abs(x) > (y > 0.9 ? 0.19 : 0.2) && y > 0.7);
/** The cut edge under the chest is drawn level, so that it is not ragged. */
function level(m, at) {
  const key = (v) => m.pos.slice(v * 3, v * 3 + 3).map((n) => n.toFixed(5)).join();
  const edges = new Map();
  for (let t = 0; t < m.idx.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = m.idx[t + k], b = m.idx[t + ((k + 1) % 3)], id = [key(a), key(b)].sort().join('|');
    const e = edges.get(id) ?? edges.set(id, { n: 0, v: [a, b] }).get(id);
    e.n++;
  }
  const open = new Set([...edges.values()].filter((e) => e.n === 1).flatMap((e) => e.v.map(key)));
  for (let v = 0; v < m.pos.length / 3; v++) {
    const [x, y] = [m.pos[v * 3], m.pos[v * 3 + 1]];
    if (Math.abs(x) < 0.185 && y < at + 0.03 && open.has(key(v))) m.pos[v * 3 + 1] = at;
  }
  return m;
}
const cortex = [...brain.keys()].filter((n) => /gyrus|lobule|cerebell|vermis|pons|medulla-oblongata|midbrain|cuneus|precuneus|pole/.test(n));
const raw = pick(brain, cortex);
const placed = move(raw, (x, y, z) => [0, 1, 2].map((r) => fit[r] * x + fit[4 + r] * y + fit[8 + r] * z + fit[12 + r]));
// It borrows the mesh library already installed for the skin lab.
const { MeshoptSimplifier } = await import(pathToFileURL(path.join(labs, 'skin/node_modules/meshoptimizer/index.js')).href);
await MeshoptSimplifier.ready;
function thin(m, keep) {
  const [idx] = MeshoptSimplifier.simplify(new Uint32Array(m.idx), new Float32Array(m.pos), 3, Math.floor((m.idx.length * keep) / 3) * 3, 0.02);
  const used = cut({ pos: m.pos, idx: Array.from(idx) }, () => true);
  return used;
}
const NODES = {
  skin: level(cut(body.get('skin'), upper), 1.056),
  skull: thin(body.get('skull'), 0.5),
  backbone: thin(cut(body.get('backbone'), (x, y) => y > 1.08), 0.6),
  bones: cut(body.get('bones'), upper),
  'spinal-cord': body.get('spinal-cord'),
  nerves: cut(body.get('nerves'), (x, y) => x > 0.005 && y > 0.79 && (y > 1.28 || x > (y < 1.02 ? 0.2 : 0.14)) && y < 1.56),
  biceps: move(pick(muscles, ['biceps-brachii-long-head-left', 'biceps-brachii-short-head-left']), (x, y, z) => [x, y + 0.8612, z + 0.0093]),
  brain: thin(placed, 0.22),
};
/* ---- write the file ---- */
function normals(m) {
  const n = new Float32Array(m.pos.length);
  for (let t = 0; t < m.idx.length; t += 3) {
    const [a, b, c] = m.idx.slice(t, t + 3).map((v) => v * 3);
    const e = [0, 1, 2].map((k) => m.pos[b + k] - m.pos[a + k]), f = [0, 1, 2].map((k) => m.pos[c + k] - m.pos[a + k]);
    const face = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) n[v + k] += face[k];
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
const parts = [], gltf = { asset: { version: '2.0', generator: 'atelier neuron make-arm' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] };
let length = 0;
const add = (array, type, componentType, extra = {}) => {
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
  const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)]);
  gltf.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length });
  gltf.accessors.push({ bufferView: gltf.bufferViews.length - 1, componentType, count: array.length / WIDTH[type], type, ...extra });
  parts.push(padded); length += padded.length;
  return gltf.accessors.length - 1;
};
for (const [name, m] of Object.entries(NODES)) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  m.pos.forEach((v, i) => { min[i % 3] = Math.min(min[i % 3], Math.fround(v)); max[i % 3] = Math.max(max[i % 3], Math.fround(v)); });
  const attributes = { POSITION: add(new Float32Array(m.pos), 'VEC3', 5126, { min, max }), NORMAL: add(normals(m), 'VEC3', 5126) };
  if (m.tissue) attributes._TISSUE = add(new Uint8Array(m.tissue), 'VEC4', 5121, { normalized: true });
  const indices = add(new Uint32Array(m.idx), 'SCALAR', 5125);
  gltf.meshes.push({ name, primitives: [{ attributes, indices }] });
  gltf.scenes[0].nodes.push(gltf.nodes.length);
  gltf.nodes.push({ name, mesh: gltf.meshes.length - 1 });
  console.log(name.padEnd(18), String(m.idx.length / 3).padStart(7), 'triangles  y', min[1].toFixed(3), max[1].toFixed(3), ' x', min[0].toFixed(3), max[0].toFixed(3), ' z', min[2].toFixed(3), max[2].toFixed(3));
}
gltf.buffers.push({ byteLength: length });
let text = Buffer.from(JSON.stringify(gltf));
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
const head = (n, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(n, 0); b.write(type, 4, 'latin1'); return b; };
const start = Buffer.alloc(12); start.write('glTF'); start.writeUInt32LE(2, 4); start.writeUInt32LE(28 + text.length + length, 8);
const glb = Buffer.concat([start, head(text.length, 'JSON'), text, head(length, 'BIN\0'), ...parts]);
fs.mkdirSync(path.join(here, 'public/models'), { recursive: true });
fs.writeFileSync(path.join(here, 'public/models/arm.glb'), glb);
console.log('arm.glb', glb.length, 'bytes; sha256', crypto.createHash('sha256').update(glb).digest('hex'));

/* ---- where the cord lies at a few heights ---- */
const cord = body.get('spinal-cord').pos;
for (const y of [1.2, 1.3, 1.4, 1.45, 1.47, 1.5, 1.55]) {
  const at = []; for (let i = 0; i < cord.length; i += 3) if (Math.abs(cord[i + 1] - y) < 0.012) at.push([cord[i], cord[i + 1], cord[i + 2]]);
  console.log('cord', y, [0, 2].map((k) => (at.reduce((s, p) => s + p[k], 0) / at.length).toFixed(3)).join(' z '));
}
