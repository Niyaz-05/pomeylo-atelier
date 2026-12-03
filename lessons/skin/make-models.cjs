/** Takes only the skin block out of the skin lab's model (the whole-body scene is left behind).
 *  node lessons/skin/make-models.cjs "../skin/public/models/skin.glb" */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(process.argv[2]);
const jsonLength = src.readUInt32LE(12);
const gltf = JSON.parse(src.slice(20, 20 + jsonLength));
const bin = src.slice(20 + jsonLength + 8);

const scene = gltf.scenes.find((s) => s.name === 'block');
const nodes = [], meshes = [], accessors = [], views = [], chunks = [];
let length = 0;
const viewMap = new Map(), accMap = new Map();
const view = (i) => {
  if (!viewMap.has(i)) {
    const v = gltf.bufferViews[i];
    const data = Buffer.alloc((v.byteLength + 3) & ~3);
    bin.copy(data, 0, v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    viewMap.set(i, views.push({ ...v, byteOffset: length }) - 1);
    chunks.push(data);
    length += data.length;
  }
  return viewMap.get(i);
};
const accessor = (i) => {
  if (!accMap.has(i)) accMap.set(i, accessors.push({ ...gltf.accessors[i], bufferView: view(gltf.accessors[i].bufferView) }) - 1);
  return accMap.get(i);
};
const each = (object) => Object.fromEntries(Object.entries(object).map(([k, i]) => [k, accessor(i)]));
const node = (i) => {
  const n = { ...gltf.nodes[i] };
  if (n.mesh !== undefined) {
    const m = gltf.meshes[n.mesh];
    n.mesh = meshes.push({ ...m, primitives: m.primitives.map((p) => ({ ...p, attributes: each(p.attributes), indices: accessor(p.indices) })) }) - 1;
  }
  const ext = n.extensions?.EXT_mesh_gpu_instancing;
  if (ext) n.extensions = { EXT_mesh_gpu_instancing: { attributes: each(ext.attributes) } };
  if (n.children) n.children = n.children.map(node);
  return nodes.push(n) - 1;
};
const roots = scene.nodes.map(node);
const out = { ...gltf, scene: 0, scenes: [{ name: 'block', nodes: roots }], nodes, meshes, accessors, bufferViews: views, buffers: [{ byteLength: length }] };
let json = Buffer.from(JSON.stringify(out));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const head = (n, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(n, 0); b.writeUInt32LE(type, 4); return b; };
const top = Buffer.alloc(12);
top.writeUInt32LE(0x46546c67, 0); top.writeUInt32LE(2, 4); top.writeUInt32LE(28 + json.length + length, 8);
const file = path.join(__dirname, 'public', 'models', 'skin-block.glb');
fs.writeFileSync(file, Buffer.concat([top, head(json.length, 0x4e4f534a), json, head(length, 0x004e4942), ...chunks]));
console.log(nodes.map((n) => n.name).join(' '), fs.statSync(file).size);
