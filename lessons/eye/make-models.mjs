/**
 * Builds the lesson's two 3D files from the eye lab's model (only reads it; credits in ../eye/public/ATTRIBUTION.md).
 *
 *   node lessons/eye/make-models.mjs
 *
 * public/models/eye.glb: the right eyeball with its muscles, optic nerve, tear parts and eye socket.
 * public/models/eye-cut.glb: the same eyeball cut level through the middle; the lower half is kept, the cut faces
 * are filled in ("face-<name>" nodes), and it is turned so that the cut faces the viewer with the front to the left.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';

const here = path.dirname(fileURLToPath(import.meta.url));
const labs = path.resolve(here, '../../..');
const { Document, NodeIO } = await import(pathToFileURL(path.join(labs, 'heart/node_modules/@gltf-transform/core/dist/index.js')).href);
const io = new NodeIO();
const source = await io.read(path.join(labs, 'eye/public/models/eye.glb'));

/** A node's corners in world space: position, normal and baked tissue data together (10 numbers each). */
function read(name) {
  const node = source.getRoot().listNodes().find((n) => n.getName() === name);
  if (!node) throw new Error(`no node ${name}`);
  const world = new THREE.Matrix4().fromArray(node.getWorldMatrix()), turn = new THREE.Matrix3().getNormalMatrix(world);
  const verts = [], index = [], v = new THREE.Vector3();
  for (const prim of node.getMesh().listPrimitives()) {
    const pos = prim.getAttribute('POSITION'), nor = prim.getAttribute('NORMAL'), tis = prim.getAttribute('_TISSUE'), first = verts.length;
    for (let i = 0; i < pos.getCount(); i++) {
      const p = v.fromArray(pos.getElement(i, [])).applyMatrix4(world).toArray();
      const n = v.fromArray(nor.getElement(i, [])).applyMatrix3(turn).normalize().toArray();
      verts.push([...p, ...n, ...(tis ? tis.getElement(i, []) : [1, 1, 0, 0])]);
    }
    const ids = prim.getIndices();
    for (let i = 0; i < ids.getCount(); i++) index.push(first + ids.getScalar(i));
  }
  return { verts, index };
}

/** Keeps what lies where keep(p) > 0, splitting the triangles that cross, and notes the cut edges. */
function clip({ verts, index }, keep) {
  const out = verts.slice(), tris = [], cuts = new Map(), segments = [];
  const cross = (a, b) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    if (!cuts.has(key)) {
      const [i, j] = a < b ? [a, b] : [b, a], da = keep(verts[i]), t = da / (da - keep(verts[j]));
      cuts.set(key, out.push(verts[i].map((x, k) => x + t * (verts[j][k] - x))) - 1);
    }
    return cuts.get(key);
  };
  for (let f = 0; f < index.length; f += 3) {
    const tri = index.slice(f, f + 3), poly = [], edge = [];
    for (let k = 0; k < 3; k++) {
      const a = tri[k], b = tri[(k + 1) % 3], ka = keep(verts[a]) > 0, kb = keep(verts[b]) > 0;
      if (ka) poly.push(a);
      if (ka !== kb) { const c = cross(a, b); poly.push(c); edge.push(c); }
    }
    for (let k = 1; k + 1 < poly.length; k++) tris.push(poly[0], poly[k], poly[k + 1]);
    if (edge.length === 2) segments.push(edge);
  }
  return { verts: out, index: tris, segments };
}

/** The flat face on the cut plane y = at: the closed outlines filled, outlines inside others being holes. */
function face({ verts, segments }, at) {
  const ids = new Map(), points = [], links = [];
  const id = (i) => {
    const key = `${verts[i][0].toFixed(6)},${verts[i][2].toFixed(6)}`;
    if (!ids.has(key)) { ids.set(key, points.push(new THREE.Vector2(verts[i][0], verts[i][2])) - 1); links.push([]); }
    return ids.get(key);
  };
  for (const [a, b] of segments) { const i = id(a), j = id(b); if (i !== j) { links[i].push(j); links[j].push(i); } }
  const used = new Set(), loops = [];
  for (let s = 0; s < points.length; s++) {
    if (used.has(s)) continue;
    const loop = [];
    for (let v = s; v !== undefined; v = links[v].find((n) => !used.has(n))) { used.add(v); loop.push(points[v]); }
    if (loop.length > 2) loops.push(loop);
  }
  const inside = (p, loop) => loop.reduce((odd, a, i) => {
    const b = loop[(i + 1) % loop.length];
    return (a.y > p.y) !== (b.y > p.y) && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x) ? !odd : odd;
  }, false);
  const depth = loops.map((l, i) => loops.filter((o, j) => i !== j && inside(l[0], o)).length);
  const out = { verts: [], index: [] };
  loops.forEach((outer, i) => {
    if (depth[i] % 2) return;
    const holes = loops.filter((h, j) => depth[j] === depth[i] + 1 && inside(h[0], outer));
    const all = [outer, ...holes].flat();
    for (const t of THREE.ShapeUtils.triangulateShape([...outer], holes.map((h) => [...h]))) {
      const [a, b, c] = t.map((k) => all[k]);
      const turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); // in (x, z), a negative turn faces +y
      for (const p of turn < 0 ? [a, b, c] : [a, c, b]) out.index.push(out.verts.push([p.x, at, p.y, 0, 1, 0, 1, 1, 0, 0]) - 1);
    }
  });
  return out;
}

async function write(file, nodes) {
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene();
  for (const [name, { verts, index }] of nodes) {
    // Only the corners still in use.
    const map = new Map(), kept = [];
    const ids = index.map((i) => map.get(i) ?? map.set(i, kept.push(verts[i]) - 1).get(i));
    const attr = (type, from, to) => doc.createAccessor().setType(type).setBuffer(buffer).setArray(new Float32Array(kept.flatMap((v) => v.slice(from, to))));
    const prim = doc.createPrimitive().setAttribute('POSITION', attr('VEC3', 0, 3)).setAttribute('NORMAL', attr('VEC3', 3, 6)).setAttribute('_TISSUE', attr('VEC4', 6, 10))
      .setIndices(doc.createAccessor().setType('SCALAR').setBuffer(buffer).setArray(new Uint32Array(ids)));
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  }
  const out = path.join(here, 'public/models', file);
  await io.write(out, doc);
  const bytes = fs.readFileSync(out);
  console.log(file, bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
}

const OUTSIDE = ['cornea', 'limbus', 'sclera', 'iris', 'lens', 'optic-nerve', 'lateral-rectus', 'medial-rectus', 'superior-rectus', 'inferior-rectus',
  'superior-oblique', 'inferior-oblique', 'trochlea', 'lacrimal-gland', 'lacrimal-sac', 'lacrimal-canaliculi', 'nasolacrimal-duct',
  'frontal-bone', 'sphenoid-bone', 'ethmoid-bone', 'maxilla', 'zygomatic-bone', 'lacrimal-bone', 'palatine-bone', 'nasal-bone'];
// The skull bones are trimmed to a box round the socket.
const BOX = [(v) => v[0] + 0.03, (v) => 0.038 - v[0], (v) => v[1] + 0.032, (v) => 0.034 - v[1], (v) => v[2] + 0.045];
const trimmed = (n) => (n.endsWith('-bone') ? BOX.reduce((mesh, keep) => clip(mesh, keep), read(n)) : read(n));
await write('eye.glb', OUTSIDE.map((n) => [n, trimmed(n)]).filter(([, mesh]) => mesh.index.length));

const CUT = ['cornea', 'limbus', 'sclera', 'choroid', 'retina', 'iris', 'ciliary-body', 'ciliary-muscle', 'ciliary-processes', 'zonule', 'lens',
  'aqueous-humour', 'vitreous', 'fovea', 'macula', 'optic-disc', 'optic-nerve'];
const AT = -0.0002; // just below the eye's middle: through the lens, the yellow spot and the start of the optic nerve
const turned = ({ verts, index }) => ({ index, verts: verts.map(([x, y, z, a, b, c, ...t]) => [-z, -x, y, -c, -a, b, ...t]) });
const cut = [];
for (const name of CUT) {
  let mesh = read(name);
  if (name === 'optic-nerve') mesh = clip(mesh, (v) => v[2] + 0.021); // only its first stretch
  const half = clip(mesh, (v) => AT - v[1]), cap = face(half, AT);
  cut.push([name, turned(half)]);
  if (cap.index.length) cut.push([`face-${name}`, turned(cap)]);
  console.log(name, 'face triangles', cap.index.length / 3);
}
await write('eye-cut.glb', cut);
