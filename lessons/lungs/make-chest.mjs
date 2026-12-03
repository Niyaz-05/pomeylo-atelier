/**
 * Builds public/models/chest.glb (the breathing chest) and airstreams.json from files already in the
 * project. Nothing is downloaded.
 *
 *   node lessons/lungs/make-chest.mjs
 *
 * - Ribs, rib cartilages, breastbone, backbone, collar bones: the skeletal lab (BodyParts3D 4.0).
 * - Diaphragm: the muscular lab (BodyParts3D 4.0).
 * - Skin of the chest (cut out of the figure) and heart: the Heart lesson's body.glb (BodyParts3D 4.0).
 * - Lungs and air tubes: the lungs lab (HuBMAP female lungs), fitted into this rib cage: moved, resized,
 *   drawn in where they would pass through a rib, and rested on the diaphragm.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const atelier = path.resolve(here, '../..');
const labs = path.resolve(atelier, '..');
const sources = {
  skeleton: path.join(labs, 'skeletal/public/models/skeleton.glb'),
  muscles: path.join(labs, 'muscular/public/models/muscles.glb'),
  body: path.join(atelier, 'lessons/heart/public/models/body.glb'),
  lungs: path.join(labs, 'lungs/public/models/lungs.glb'),
};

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

const skeleton = read(sources.skeleton), muscles = read(sources.muscles), body = read(sources.body), lungs = read(sources.lungs);
// The lab skeleton and muscles are BodyParts3D moved down and back; this puts them back (checked on rib 1 and the diaphragm).
const lift = (m) => move(m, (x, y, z) => [x, y + 0.8612, z + 0.0093]);
const bone = {
  ribs: lift(where(skeleton, (n) => /^rib-\d+-(left|right)$/.test(n))),
  'rib-cartilage': lift(where(skeleton, (n) => n.startsWith('costal-cartilage-'))),
  sternum: lift(pick(skeleton, ['manubrium', 'sternal-body', 'xiphoid'])),
  spine: lift(where(skeleton, (n) => /^(t\d+|disc-t\d+|c6|c7|disc-c7|l1|disc-l1)$/.test(n))),
  'collar-bones': lift(pick(skeleton, ['clavicle-left', 'clavicle-right'])),
};
const diaphragm = lift(pick(muscles, ['diaphragm']));

/* ---- fit the lungs into this rib cage ---- */
const FIT = { scale: [0.9, 1.1, 1.02], shift: [0, 1.3, 0.012] };
const fit = (x, y, z) => [x * FIT.scale[0] + FIT.shift[0], y * FIT.scale[1] + FIT.shift[1], z * FIT.scale[2] + FIT.shift[2]];

const ANGLES = 48, LEVELS = 24, LOW = 1.12, HIGH = 1.47, AXIS_Z = 0.005;
const cell = (x, y, z) => [
  Math.floor(((Math.atan2(x, z - AXIS_Z) + Math.PI) / (2 * Math.PI)) * ANGLES) % ANGLES,
  Math.max(0, Math.min(LEVELS - 1, Math.floor(((y - LOW) / (HIGH - LOW)) * LEVELS))),
];
/** How far out the inside of the rib cage lies, by direction and height. */
const wall = Array.from({ length: ANGLES }, () => Array(LEVELS).fill(Infinity));
for (const m of [bone.ribs, bone['rib-cartilage'], bone.sternum]) {
  for (let i = 0; i < m.pos.length; i += 3) {
    const [x, y, z] = m.pos.slice(i, i + 3);
    if (y < LOW || y > HIGH) continue;
    const [a, l] = cell(x, y, z);
    wall[a][l] = Math.min(wall[a][l], Math.hypot(x, z - AXIS_Z));
  }
}
// Gaps between ribs take their neighbours' value; then the whole surface is smoothed.
for (let pass = 0; pass < 12; pass++) {
  const next = wall.map((row) => row.slice());
  for (let a = 0; a < ANGLES; a++) for (let l = 0; l < LEVELS; l++) {
    const around = [wall[(a + 1) % ANGLES][l], wall[(a + ANGLES - 1) % ANGLES][l], wall[a][l + 1], wall[a][l - 1]].filter((v) => v !== undefined && v < Infinity);
    if (!around.length) continue;
    const mean = around.reduce((s, v) => s + v, 0) / around.length;
    next[a][l] = wall[a][l] === Infinity ? mean : pass > 7 ? (wall[a][l] + mean) / 2 : wall[a][l];
  }
  wall.splice(0, ANGLES, ...next);
}
const wallAt = (x, y, z) => {
  const fa = ((Math.atan2(x, z - AXIS_Z) + Math.PI) / (2 * Math.PI)) * ANGLES - 0.5;
  const fl = Math.max(0, Math.min(LEVELS - 1.001, ((y - LOW) / (HIGH - LOW)) * LEVELS - 0.5));
  const a = Math.floor(fa), l = Math.floor(fl), u = fa - a, v = fl - l;
  const at = (i, j) => wall[(i + ANGLES) % ANGLES][j];
  return (at(a, l) * (1 - u) + at(a + 1, l) * u) * (1 - v) + (at(a, l + 1) * (1 - u) + at(a + 1, l + 1) * u) * v;
};
/** The height of the top of the diaphragm above each spot of the floor plan. */
const STEP = 0.012, dome = new Map();
const key = (i, k) => `${i},${k}`;
for (let t = 0; t < diaphragm.idx.length; t += 3) {
  const tri = [0, 1, 2].map((c) => diaphragm.pos.slice(diaphragm.idx[t + c] * 3, diaphragm.idx[t + c] * 3 + 3));
  for (let u = 0; u <= 1; u += 0.1) for (let v = 0; u + v <= 1.0001; v += 0.1) {
    const p = [0, 1, 2].map((c) => tri[0][c] * (1 - u - v) + tri[1][c] * u + tri[2][c] * v);
    const k = key(Math.round(p[0] / STEP), Math.round(p[2] / STEP));
    dome.set(k, Math.max(dome.get(k) ?? -Infinity, p[1]));
  }
}
const domeAt = (x, z) => {
  let sum = 0, weight = 0;
  for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) {
    const h = dome.get(key(Math.round(x / STEP) + i, Math.round(z / STEP) + k));
    if (h === undefined) continue;
    const w = 1 / (1 + i * i + k * k);
    sum += h * w; weight += w;
  }
  return weight ? sum / weight : -Infinity;
};
/** Values above `limit` are pressed softly into the little room left below `limit + room`. */
const press = (v, limit, room) => (v <= limit ? v : limit + room * Math.tanh((v - limit) / room / 3));
const inside = (x, y, z) => {
  const floor = domeAt(x, z) + 0.006;
  if (y < floor) y = -press(-y, -floor, 0.007);
  const r = Math.hypot(x, z - AXIS_Z), max = wallAt(x, y, z) - 0.004;
  const k = r > 0 ? press(r, max * 0.84, max * 0.15) / r : 1;
  return [x * k, y, AXIS_Z + (z - AXIS_Z) * k];
};
const fitted = (m) => move(m, fit);
const lungShape = (side) => move(fitted(where(lungs, (n) => n.startsWith(side) && n.endsWith('-segment'))), inside);

/* ---- the skin of the chest, cut out of the whole figure ---- */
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

const NODES = {
  skin: cut(body.get('skin'), (x, y) => y > 1.04 && y < 1.57 && Math.abs(x) < 0.2),
  ...bone,
  diaphragm,
  heart: body.get('heart-wall'),
  'right-lung': lungShape('right-'),
  'left-lung': lungShape('left-'),
  airways: fitted(where(lungs, (n) => n === 'trachea' || n === 'carina' || n.endsWith('-bronchus'))),
  'airway-cartilage': fitted(pick(lungs, ['tracheal-cartilage', 'right-main-bronchus-cartilage', 'left-main-bronchus-cartilage', 'thyroid-cartilage', 'cricoid-cartilage', 'epiglottis'])),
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
const parts = [], gltf = { asset: { version: '2.0', generator: 'atelier lungs make-chest' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] };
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
fs.writeFileSync(path.join(here, 'public/models/chest.glb'), glb);
fs.copyFileSync(sources.lungs, path.join(here, 'public/models/lungs.glb'));
console.log('chest.glb', glb.length, 'bytes; sha256', crypto.createHash('sha256').update(glb).digest('hex'));

/* ---- air paths: top of the windpipe, down the branches, into each part of each lung ---- */
const geometry = JSON.parse(fs.readFileSync(path.join(labs, 'lungs/src/lungs/generated/geometry.json'))).structures;
const spec = JSON.parse(fs.readFileSync(path.join(labs, 'lungs/src/lungs/source/structures.source.json'))).structures;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const line = (id, from) => { const l = geometry[id].centreline; return dist(l[0], from) <= dist(l.at(-1), from) ? l : [...l].reverse(); };
const streams = [];
for (const segment of spec.filter((s) => s.layer === 'segment')) {
  const bronchus = spec.find((s) => s.supplies === segment.id && geometry[s.id]?.centreline);
  if (!bronchus) continue;
  const lobar = `${segment.lobe.replace('-lobe', '')}-lobar-bronchus`.replace('right-upper-lobar', 'right-upper-lobar');
  const points = [...line('trachea', geometry['cricoid-cartilage'].centroid)];
  const add2 = (id) => { if (geometry[id]?.centreline) points.push(...line(id, points.at(-1))); };
  add2(`${segment.side}-main-bronchus`);
  add2(lobar);
  add2(bronchus.id);
  points.push(geometry[segment.id].interiorPoint ?? geometry[segment.id].centroid);
  streams.push(points.map((p, i) => { const q = i === points.length - 1 ? inside(...fit(...p)) : fit(...p); return q.map((v) => Math.round(v * 1e4) / 1e4); }));
}
fs.writeFileSync(path.join(here, 'airstreams.json'), JSON.stringify(streams));
console.log(streams.length, 'air paths');
