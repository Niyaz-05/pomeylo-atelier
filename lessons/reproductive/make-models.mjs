/**
 * Builds the lesson's two 3D files and the egg's path from the reproductive lab. It only reads files
 * that are already on this computer.   node lessons/reproductive/make-models.mjs
 *
 * Only the internal organs of school diagrams are copied. No external genital part and no skin is copied,
 * and the male urethra is cut off after its first short piece.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const labs = path.resolve(here, '../../..');
const { NodeIO } = await import(pathToFileURL(path.join(labs, 'heart/node_modules/@gltf-transform/core/dist/index.js')).href);
const { ALL_EXTENSIONS } = await import(pathToFileURL(path.join(labs, 'heart/node_modules/@gltf-transform/extensions/dist/index.js')).href).catch(() => ({ ALL_EXTENSIONS: [] }));

const pair = (...names) => names.flatMap((n) => [`${n}-left`, `${n}-right`]);
const KEEP = {
  female: ['uterine-fundus', 'uterine-body', 'uterine-cornua', 'lower-uterine-segment', 'uterine-wall-anterior', 'uterine-wall-posterior', 'cervix', 'vagina', 'vaginal-fornix', 'endometrium',
    ...pair('tube-isthmus', 'tube-ampulla', 'tube-infundibulum', 'tube-fimbriae', 'ovary', 'ovarian-ligament')],
  male: [...pair('testis', 'epididymis', 'deferent-duct', 'seminal-vesicle', 'ejaculatory-duct'), 'prostate', 'urinary-bladder', 'prostatic-urethra', 'membranous-urethra'],
};

for (const [body, keep] of Object.entries(KEEP)) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const lab = await io.read(path.join(labs, `reproductive/public/models/${body}.glb`));
  const found = new Set();
  for (const node of lab.getRoot().listNodes()) {
    if (keep.includes(node.getName())) { found.add(node.getName()); continue; }
    const mesh = node.getMesh();
    node.dispose();
    if (mesh) {
      for (const p of mesh.listPrimitives()) {
        for (const a of [...p.listAttributes(), ...p.listTargets().flatMap((t) => t.listAttributes()), p.getIndices()]) a?.dispose();
        for (const t of p.listTargets()) t.dispose();
        p.dispose();
      }
      mesh.dispose();
    }
  }
  // The lining has a shape that changes (a morph target), which the engine's model page cannot draw:
  // one middle thickness is fixed into the shape, and the target is removed.
  for (const mesh of lab.getRoot().listMeshes()) {
    for (const p of mesh.listPrimitives()) {
      for (const t of p.listTargets()) {
        const base = p.getAttribute('POSITION').clone(), delta = t.getAttribute('POSITION'), a = [0, 0, 0], d = [0, 0, 0];
        for (let i = 0; i < base.getCount(); i++) { base.getElement(i, a); delta.getElement(i, d); base.setElement(i, a.map((v, k) => v + 0.6 * d[k])); }
        p.setAttribute('POSITION', base);
        for (const x of t.listAttributes()) x.dispose();
        t.dispose();
      }
    }
    mesh.setWeights([]);
  }
  for (const node of lab.getRoot().listNodes()) node.setWeights([]);
  const missing = keep.filter((n) => !found.has(n));
  if (missing.length) throw new Error(`${body}: no ${missing}`);
  for (const a of lab.getRoot().listAccessors()) if (a.listParents().length < 2) a.dispose();
  const out = path.join(here, 'public/models', `${body}.glb`);
  await io.write(out, lab);
  const bytes = fs.readFileSync(out);
  console.log(body, found.size, 'parts', bytes.length, 'bytes; sha256', crypto.createHash('sha256').update(bytes).digest('hex'));
}

/* The path the egg takes, traced by the lab through the middle of the left tube. */
const routes = JSON.parse(fs.readFileSync(path.join(labs, 'reproductive/src/repro/generated/female.json'))).structures.$routes.segments;
const round = (pts) => pts.map((p) => p.map((v) => +v.toFixed(5)));
fs.writeFileSync(path.join(here, 'route.json'), JSON.stringify({ egg: round(routes['egg-left']), embryo: round(routes['embryo-left']) }));
