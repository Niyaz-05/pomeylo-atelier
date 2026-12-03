/**
 * public/models/head.glb: a see-through head and neck, and the skull with a window cut over the ear.
 *   node lessons/ear/make-head.mjs
 * Skin: BodyParts3D 4.0, taken from lessons/brain/public/models/body.glb (head and neck only), carried into the
 * ear lab's frame. Bone: the skull and temporal bone of the ear model; triangles in front of the ear are removed.
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';

const here = path.dirname(fileURLToPath(import.meta.url));
const { Document, NodeIO } = await import(pathToFileURL(path.resolve(here, '../../../heart/node_modules/@gltf-transform/core/dist/index.js')).href);
const io = new NodeIO();

async function triangles(file, name, map = (v) => v) {
  const node = (await io.read(file)).getRoot().listNodes().find((n) => n.getName() === name);
  const world = new THREE.Matrix4().fromArray(node.getWorldMatrix()), out = [];
  for (const prim of node.getMesh().listPrimitives()) {
    const a = prim.getAttribute('POSITION'), idx = prim.getIndices(), v = [0, 0, 0];
    const n = idx ? idx.getCount() : a.getCount();
    for (let i = 0; i < n; i += 3) out.push([0, 1, 2].map((k) => map(new THREE.Vector3(...a.getElement(idx ? idx.getScalar(i + k) : i + k, v)).applyMatrix4(world))));
  }
  return out;
}

// BodyParts3D metres -> ear frame: mirrored, origin at the right eardrum (found by matching the same skull bones).
const toEar = (v) => v.set(-v.x - 0.045, v.y - 1.5815, v.z + 0.011);
const skin = (await triangles(path.join(here, '../brain/public/models/body.glb'), 'skin', toEar))
  .map(([a, b, c]) => [a, c, b])
  .filter((t) => t.every((p) => p.y > -0.105))
  // Its own outer ear is left out: the ear model's outer ear stands there.
  .filter((t) => !t.every((p) => p.x > 0.012 && p.y > -0.03 && p.y < 0.036 && p.z > -0.028 && p.z < 0.018));

const VIEW = new THREE.Vector3(0.4, 0.18, 0.9).normalize(), CENTRE = new THREE.Vector3(-0.002, 0.001, 0);
const inWindow = (p) => { const d = p.clone().sub(CENTRE), deep = d.dot(VIEW); return deep > -0.01 && d.addScaledVector(VIEW, -deep).length() < 0.023; };
/** Cuts the window with a fairly clean edge: triangles on the edge are split before being dropped. */
function cut([a, b, c], level, out) {
  const inside = [a, b, c].filter(inWindow).length;
  if (inside === 3) return;
  const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
  if ((inside || long > 0.012) && level < 4 && long > 0.0015) {
    const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
    for (const t of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]) cut(t, level + 1, out);
  } else if (inside < 2) out.push([a, b, c]);
}
const ear = path.join(here, 'public/models/ear.glb');
const window = async (name) => { const out = []; for (const t of await triangles(ear, name)) cut(t, 0, out); return out; };

const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene('head');
function add(name, list) {
  const found = new Map(), pos = [], nor = [], idx = [];
  for (const t of list) {
    const face = t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0]));
    for (const p of t) {
      const key = p.toArray().map((x) => x.toFixed(5)).join();
      let k = found.get(key);
      if (k === undefined) { k = pos.length; found.set(key, k); pos.push(p); nor.push(new THREE.Vector3()); }
      nor[k].add(face); idx.push(k);
    }
  }
  const acc = (data, type) => doc.createAccessor().setArray(data).setType(type).setBuffer(buffer);
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', acc(new Float32Array(pos.flatMap((p) => p.toArray())), 'VEC3'))
    .setAttribute('NORMAL', acc(new Float32Array(nor.flatMap((n) => n.normalize().toArray())), 'VEC3'))
    .setIndices(acc(new Uint32Array(idx), 'SCALAR'));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  console.log(name, list.length);
}
add('skin', skin);
add('temporal', await window('temporal-bone'));
add('skull', await window('skull'));
await io.write(path.join(here, 'public/models/head.glb'), doc);
