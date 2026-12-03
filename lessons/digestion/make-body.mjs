/**
 * Builds public/models/body.glb and route.json: a see-through human figure with the whole food path
 * (mouth to rectum) and the organs that send juices into it, from the BodyParts3D 4.0 data (CC BY 4.0)
 * as converted by Human Atlas.
 *
 *   node lessons/digestion/make-body.mjs <human-atlas>/public/models
 *
 * Like the heart lesson's script, it borrows the mesh library already installed for the heart lab.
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
  return { positions: new Float32Array(at(p.positions, p.vertexCount * 12)), indices: new Uint32Array(at(p.indices, p.indexCount * 4)) };
}

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dist = (a, b) => Math.hypot(...sub(a, b));
const mean = (list) => mul(list.reduce(add, [0, 0, 0]), 1 / list.length);

/** One element with the points that share a place joined into one. */
function welded(p) {
  const m = read(p), key = new Map(), points = [], to = [];
  for (let i = 0; i < m.positions.length / 3; i++) {
    const v = [m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]];
    const k = v.map((c) => c.toFixed(5)).join();
    if (!key.has(k)) { key.set(k, points.length); points.push(v); }
    to.push(key.get(k));
  }
  const faces = [];
  for (let t = 0; t < m.indices.length; t += 3) {
    const f = [to[m.indices[t]], to[m.indices[t + 1]], to[m.indices[t + 2]]];
    if (f[0] !== f[1] && f[1] !== f[2] && f[0] !== f[2]) faces.push(f);
  }
  return { points, faces };
}

/** One step of Loop subdivision: four triangles for one, on a rounder surface. */
function loop({ points, faces }) {
  const edges = new Map(), near = points.map(() => new Set()), rim = points.map(() => []);
  for (const f of faces) for (let i = 0; i < 3; i++) {
    const a = f[i], b = f[(i + 1) % 3], c = f[(i + 2) % 3], k = a < b ? `${a},${b}` : `${b},${a}`;
    (edges.get(k) ?? edges.set(k, { a, b, others: [] }).get(k)).others.push(c);
    near[a].add(b); near[b].add(a);
  }
  for (const e of edges.values()) if (e.others.length !== 2) { rim[e.a].push(e.b); rim[e.b].push(e.a); }
  const out = points.map((v, i) => {
    if (rim[i].length === 2) return add(mul(v, 0.75), mul(add(points[rim[i][0]], points[rim[i][1]]), 0.125));
    const n = near[i].size;
    if (rim[i].length || n < 3) return v;
    const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
    return [...near[i]].reduce((s, j) => add(s, mul(points[j], beta)), mul(v, 1 - n * beta));
  });
  const mid = new Map();
  for (const [k, e] of edges) {
    const ends = add(points[e.a], points[e.b]);
    mid.set(k, out.length);
    out.push(e.others.length === 2 ? add(mul(ends, 0.375), mul(add(points[e.others[0]], points[e.others[1]]), 0.125)) : mul(ends, 0.5));
  }
  const m = (a, b) => mid.get(a < b ? `${a},${b}` : `${b},${a}`);
  return { points: out, faces: faces.flatMap(([a, b, c]) => [[a, m(a, b), m(c, a)], [b, m(b, c), m(a, b)], [c, m(c, a), m(b, c)], [m(a, b), m(b, c), m(c, a)]]) };
}

function normals({ points, faces }) {
  const n = points.map(() => [0, 0, 0]);
  for (const [a, b, c] of faces) {
    const u = sub(points[b], points[a]), v = sub(points[c], points[a]);
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of [a, b, c]) n[i] = add(n[i], face);
  }
  return n.map((v) => mul(v, 1 / (Math.hypot(...v) || 1)));
}

const byName = (test) => atlas.parts.filter((p) => test.test(p.name));
const byId = (...ids) => ids.map((id) => atlas.parts.find((p) => p.id === id) ?? (() => { throw new Error(`no part ${id}`); })());
const gut = (test) => atlas.parts.filter((p) => p.system === 'digestive' && test.test(p.name));
const SMALL = gut(/(ileum|jejunum|Ileocecal junction)/);

/** node name → elements, how many times to smooth, and the share of triangles kept where the data is finer than needed. */
const NODES = {
  skin: { parts: byId('FJ2810'), smooth: 0 },
  spine: { parts: byName(/(cervical|thoracic|lumbar) vertebra$|^Atlas$|^Axis$|^Sacrum$/), smooth: 0, keep: 0.22 },
  ribs: { parts: byName(/^(Left|Right) \w+ rib$|costal cartilage$/), smooth: 0, keep: 0.35 },
  jaw: { parts: byId('FJ3289'), smooth: 1, keep: 0.4 },
  'teeth-upper': { parts: byName(/ upper .*tooth$/), smooth: 0 },
  'teeth-lower': { parts: byName(/ lower .*tooth$/), smooth: 0 },
  'gums-upper': { parts: byId('FJ1252'), smooth: 0 },
  'gums-lower': { parts: byId('FJ1253'), smooth: 0 },
  tongue: { parts: byId('FJ2761'), smooth: 2 },
  'salivary-glands': { parts: byId('FJ2765', 'FJ2766', 'FJ2767', 'FJ2768'), smooth: 2, keep: 0.4 },
  throat: { parts: byId('FJ2740', 'FJ2742', 'FJ2747', 'FJ2752', 'FJ2754', 'FJ2759'), smooth: 0, keep: 0.35 },
  oesophagus: { parts: byId('FJ2563'), smooth: 2 },
  stomach: { parts: byId('FJ2564'), smooth: 1 },
  liver: { parts: byName(/^Hepatovenous segment|^Caudate lobe of liver$/), smooth: 0, keep: 0.6 },
  gallbladder: { parts: byId('FJ2817'), smooth: 1, keep: 0.4 },
  'bile-ducts': { parts: byId('FJ3079', 'FJ3080', 'FJ3096', 'FJ3123'), smooth: 1, keep: 0.4 },
  pancreas: { parts: byId('FJ2629'), smooth: 1, keep: 0.4 },
  duodenum: { parts: byId('FJ2573'), smooth: 1 },
  'small-intestine': { parts: SMALL, smooth: 1 },
  'large-intestine': { parts: byId('FJ2565', 'FJ2566', 'FJ2567', 'FJ2572'), smooth: 1 },
  rectum: { parts: byId('FJ2571'), smooth: 1 },
};

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('body');
const built = {};
let total = 0;
for (const [name, spec] of Object.entries(NODES)) {
  if (!spec.parts.length) throw new Error(`no elements for ${name}`);
  const pos = [], nor = [], idx = [];
  for (const p of spec.parts) {
    let m = welded(p);
    for (let i = 0; i < spec.smooth; i++) m = loop(m);
    if (spec.keep) {
      const flat = new Float32Array(m.points.flat()), index = new Uint32Array(m.faces.flat());
      const [kept] = MeshoptSimplifier.simplify(index, flat, 3, Math.max(60, Math.floor((index.length * spec.keep) / 3) * 3), 0.01);
      const remap = new Map(), points = [];
      const at = (v) => remap.get(v) ?? (points.push(m.points[v]), remap.set(v, points.length - 1), points.length - 1);
      m = { points, faces: Array.from({ length: kept.length / 3 }, (_, t) => [at(kept[t * 3]), at(kept[t * 3 + 1]), at(kept[t * 3 + 2])]) };
    }
    const n = normals(m), base = pos.length / 3;
    m.points.forEach((v) => pos.push(...v)); n.forEach((v) => nor.push(...v));
    m.faces.forEach((f) => idx.push(base + f[0], base + f[1], base + f[2]));
  }
  // A school figure: the front of the pelvis is drawn smooth.
  if (name === 'skin') smoothPelvis(pos, nor, idx);
  built[name] = Array.from({ length: pos.length / 3 }, (_, i) => pos.slice(i * 3, i * 3 + 3));
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc(new Float32Array(pos), 'VEC3')).setAttribute('NORMAL', acc(new Float32Array(nor), 'VEC3'));
  prim.setIndices(acc(pos.length / 3 < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  total += idx.length / 3;
  console.log(name.padEnd(18), String(spec.parts.length).padStart(3), 'elements', String(idx.length / 3).padStart(7), 'triangles');
}
const out = path.join(here, 'public', 'models', 'body.glb');
fs.mkdirSync(path.dirname(out), { recursive: true });
await new NodeIO().write(out, doc);
const bytes = fs.readFileSync(out);
console.log('total', total, 'triangles;', bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
console.log('atlas sha256', crypto.createHash('sha256').update(atlasBytes).digest('hex'));

/* ---------- The route food takes, as points through the middle of each organ ---------- */

/** The middle line of a tube: points grouped by how far they are, over the surface, from the end nearest `from`. */
function middle(part, from, bins) {
  const { points, faces } = loop(welded(part));
  const near = points.map(() => new Set());
  for (const f of faces) for (let i = 0; i < 3; i++) { near[f[i]].add(f[(i + 1) % 3]); near[f[(i + 1) % 3]].add(f[i]); }
  const far = points.map(() => Infinity), done = new Uint8Array(points.length);
  let start = 0;
  points.forEach((v, i) => { if (dist(v, from) < dist(points[start], from)) start = i; });
  // Everything close to the first point starts together, so that the line begins in the middle of the end.
  points.forEach((v, i) => { if (dist(v, points[start]) < 0.012) far[i] = 0; });
  for (;;) {
    let at = -1;
    for (let i = 0; i < points.length; i++) if (!done[i] && far[i] < Infinity && (at < 0 || far[i] < far[at])) at = i;
    if (at < 0) break;
    done[at] = 1;
    for (const j of near[at]) far[j] = Math.min(far[j], far[at] + dist(points[at], points[j]));
  }
  const max = Math.max(...far.filter(Number.isFinite));
  const groups = Array.from({ length: bins }, () => []);
  points.forEach((v, i) => { if (Number.isFinite(far[i])) groups[Math.min(bins - 1, Math.floor((far[i] / max) * bins))].push(v); });
  return groups.filter((g) => g.length).map(mean);
}
const one = (id) => byId(id)[0];
const centre = (id) => mean(welded(one(id)).points);

const route = [];
const stops = {};
const push = (points) => points.forEach((p) => { if (!route.length || dist(route.at(-1), p) > 0.004) route.push(p); });
const stop = (id) => { stops[id] = route.length - 1; };
const half = (id, points) => { const m = Math.ceil(points.length / 2); push(points.slice(0, m)); stop(id); push(points.slice(m)); };

// Mouth: from the front teeth back over the tongue, then down the throat.
push([[0, 1.5315, 0.074]]);
push([[0, 1.532, 0.05]]); stop('mouth'); // between the teeth, where they meet
push([[0, 1.534, 0.032], [0, 1.525, 0.012], [0, 1.505, 0.002], [0, 1.485, -0.003]]);
const pipe = middle(one('FJ2563'), [0, 1.48, -0.01], 14);
half('foodpipe', pipe);
const duodenum = middle(one('FJ2573'), centre('FJ2564'), 14);
const stomach = middle(one('FJ2564'), pipe.at(-1), 9);
half('stomach', stomach.slice(0, -1));
push([mean([stomach.at(-1), duodenum[0]])]);
half('small', duodenum);
// The coils: piece by piece, always to the nearest piece not yet visited, from the first part to the last.
let here0 = duodenum.at(-1);
const coil = [];
for (const group of [/Proximal part of jejunum/, /Middle part of jejunum/, /Distal part of jejunum/, /Proximal part of ileum/, /Middle part of ileum/, /Distal part of ileum/, /Ileocecal junction/]) {
  const left = SMALL.filter((p) => group.test(p.name)).map((p) => centre(p.id));
  while (left.length) {
    let best = 0;
    left.forEach((c, i) => { if (dist(c, here0) < dist(left[best], here0)) best = i; });
    [here0] = left.splice(best, 1);
    coil.push(here0);
  }
}
half('villi', coil);
const ascending = middle(one('FJ2566'), [-0.075, 0.9, 0.02], 12);
push(ascending);
const transverse = middle(one('FJ2572'), ascending.at(-1), 14);
half('large', transverse);
const descending = middle(one('FJ2567'), transverse.at(-1), 18);
push(descending);
push(middle(one('FJ2571'), descending.at(-1), 8));
stop('rectum');

// The two juices: bile from the liver's ducts, pancreatic juice along the pancreas, both into the duodenum.
const entry = duodenum.reduce((best, p) => (dist(p, centre('FJ3079')) < dist(best, centre('FJ3079')) ? p : best));
const bile = [...middle(one('FJ3079'), [-0.035, 1.19, 0.035], 6), entry];
const duct = welded(one('FJ2630')).points;
const xs = duct.map((v) => v[0]), lo = Math.min(...xs), hi = Math.max(...xs);
const along = Array.from({ length: 8 }, (_, i) => duct.filter((v) => Math.min(7, Math.floor(((hi - v[0]) / (hi - lo)) * 8)) === i)).filter((g) => g.length).map(mean);
const juice = [...along, entry];

const round = (list) => list.map((p) => p.map((c) => Math.round(c * 10000) / 10000));
fs.writeFileSync(path.join(here, 'route.json'), `${JSON.stringify({ route: round(route), stops, bile: round(bile), juice: round(juice) })}\n`);
console.log('route', route.length, 'points', JSON.stringify(stops));
const box = (list) => [0, 1, 2].map((i) => `${Math.min(...list.map((p) => p[i])).toFixed(3)}..${Math.max(...list.map((p) => p[i])).toFixed(3)}`).join(' ');
for (const name of ['teeth-upper', 'tongue', 'stomach', 'small-intestine', 'rectum', 'liver']) console.log(name, box(built[name]));
