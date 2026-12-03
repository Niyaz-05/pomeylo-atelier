/**
 * Paints the root model cell by cell: the two lengthwise cut faces, the slice across the top and the
 * outer surface. Cells lie in files along the root, as they do in real roots: tiny and full where they
 * divide, longer higher up. Each picture comes with a height picture (walls stand out) and a map of which
 * part every point belongs to, used for tapping and for lighting one part.
 */
import { noise } from '../../src/engine/three/organic';
import { ARMS, GAP, LAYER, PART_OF, TIP, TOP, ZONE, inner, layerAt, radius, type RootId, type Tissue } from './root';

/** The number a part carries in the map (0 is none). */
export const CODES: (RootId | null)[] = [null, 'epidermis', 'cortex', 'xylem', 'phloem', 'meristem', 'cap'];
export const code = (id: string | null) => Math.max(0, CODES.indexOf(id as RootId));
export interface Painted { colour: HTMLCanvasElement; height: HTMLCanvasElement; ids: Uint8Array; w: number; h: number }

type RGB = [number, number, number];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const LOOK: Record<Tissue, { wall: RGB; lumen: RGB; thick: number }> = {
  epidermis: { wall: rgb('#fdf6e0'), lumen: rgb('#dcc58f'), thick: 0.011 },
  cortex: { wall: rgb('#f6f0d2'), lumen: rgb('#c6bd83'), thick: 0.008 },
  endodermis: { wall: rgb('#f4c566'), lumen: rgb('#a87526'), thick: 0.014 },
  stele: { wall: rgb('#f1e4d4'), lumen: rgb('#b99a84'), thick: 0.006 },
  xylem: { wall: rgb('#ffb08a'), lumen: rgb('#8e2f22'), thick: 0.012 },
  phloem: { wall: rgb('#d3f5e4'), lumen: rgb('#2f8a76'), thick: 0.007 },
  meristem: { wall: rgb('#fbe3d6'), lumen: rgb('#d58f8a'), thick: 0.006 },
  cap: { wall: rgb('#efd095'), lumen: rgb('#a56a2c'), thick: 0.009 },
};
const NUCLEUS = rgb('#842452'), GAP_COLOUR = rgb('#5a4a26');

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

function canvas(w: number, h: number) {
  const colour = document.createElement('canvas'), height = document.createElement('canvas');
  colour.width = height.width = w; colour.height = height.height = h;
  const image = new ImageData(w, h), relief = new ImageData(w, h), ids = new Uint8Array(w * h);
  const set = (p: number, c: ArrayLike<number>, k: number, lift: number, id: number) => {
    const i = p * 4;
    image.data[i] = c[0]! * k; image.data[i + 1] = c[1]! * k; image.data[i + 2] = c[2]! * k; image.data[i + 3] = 255;
    relief.data[i] = relief.data[i + 1] = relief.data[i + 2] = lift * 255; relief.data[i + 3] = 255;
    ids[p] = id;
  };
  const done = (): Painted => {
    colour.getContext('2d')!.putImageData(image, 0, 0);
    height.getContext('2d')!.putImageData(relief, 0, 0);
    return { colour, height, ids, w, h };
  };
  return { set, done };
}

/** A patch of fine mottling, repeated over the pictures. */
let speckled: Float32Array | null = null;
const speckle = () => (speckled ??= new Float32Array(256 * 256).map((_, i) => 1 + noise((i % 256) * 0.16, Math.floor(i / 256) * 0.16, 3) * 0.07 + (hash(i, 9) - 0.5) * 0.07));

/** How far inside a rounded box a point is, from its distances to the nearer side and the nearer end. */
const rounded = (x: number, y: number, r: number) => (x < r && y < r ? r - Math.hypot(r - x, r - y) : Math.min(x, y));

/** How long cells are at each height: short where they divide, long where they are grown. */
const length = (y: number) => mix(0.06, 0.27, clamp((y - ZONE.meristemTop + 0.15) / 1.1));
/** Counts cells up from the tip, so that rows stay in step as the cells grow longer. */
const STEPS = 1200;
const counted = (() => {
  const out = new Float32Array(STEPS + 1);
  for (let i = 1; i <= STEPS; i++) out[i] = out[i - 1]! + (TOP - TIP) / STEPS / length(TIP + ((i - 0.5) / STEPS) * (TOP - TIP));
  return out;
})();
const rows = (y: number) => {
  const at = clamp((y - TIP) / (TOP - TIP)) * STEPS, i = Math.min(STEPS - 1, Math.floor(at));
  return mix(counted[i]!, counted[i + 1]!, at - i);
};

/** Edges of the cell files, as shares of the radius inside the cap, and the tissue of each file. */
function files(side: 'left' | 'right') {
  const edges: number[] = [0], kinds: Tissue[] = [];
  const add = (to: number, count: number, kind: Tissue) => {
    const from = edges[edges.length - 1]!;
    for (let i = 1; i <= count; i++) { edges.push(from + ((to - from) * i) / count); kinds.push(kind); }
  };
  if (side === 'left') { add(LAYER.core, 2, 'xylem'); add(LAYER.xylem, 4, 'xylem'); add(LAYER.stele, 2, 'stele'); }
  else { add(LAYER.core, 2, 'xylem'); add(LAYER.phloemIn, 2, 'stele'); add(LAYER.phloemOut, 3, 'phloem'); add(LAYER.stele, 2, 'stele'); }
  add(LAYER.endodermis, 1, 'endodermis');
  add(LAYER.cortex, 5, 'cortex');
  add(LAYER.epidermis, 1, 'epidermis');
  return { edges, kinds };
}

/** One lengthwise cut face: across is from the middle to the surface, down is from the top to the tip. */
export function paintFace(side: 'left' | 'right', w = 512, h = 1792): Painted {
  const { set, done } = canvas(w, h), { edges, kinds } = files(side), grain = speckle();
  const seed = side === 'left' ? 3 : 41;
  const wobble = new Float32Array(h * (edges.length));
  for (let j = 0; j < h; j++) for (let i = 1; i < edges.length - 1; i++) wobble[j * edges.length + i] = noise(i * 7.3 + seed, (j / h) * 38, 0.5) * 0.006;
  for (let j = 0; j < h; j++) {
    const y = TOP - ((j + 0.5) / h) * (TOP - TIP), whole = radius(y), body = inner(y), s = rows(y), long = length(y);
    for (let i = 0; i < w; i++) {
      const p = j * w + i, r = ((i + 0.5) / w) * whole, fleck = grain[(j & 255) * 256 + (i & 255)]!;
      if (y < ZONE.capTop && r >= body) { capCell(set, p, r, y, body, fleck); continue; }
      const q = r / body;
      // Which file, with edges that wander a little.
      let c = 0;
      while (c < kinds.length - 1 && q > edges[c + 1]! + wobble[j * edges.length + c + 1]!) c++;
      const from = edges[c]! + (c ? wobble[j * edges.length + c]! : 0), to = edges[c + 1]! + (c + 1 < kinds.length ? wobble[j * edges.length + c + 1]! : 0);
      const dividing = y < ZONE.meristemTop, grown = clamp((y - ZONE.meristemTop) / (ZONE.matureLow - ZONE.meristemTop));
      const kind: Tissue = dividing ? 'meristem' : kinds[c]!;
      const tube = !dividing && grown > 0.55 && (kind === 'xylem' || kind === 'phloem');
      // Tubes are made of longer cells.
      const stretch = tube ? (kind === 'xylem' ? 0.4 : 0.55) : kind === 'epidermis' ? 0.85 : 1;
      const v = s * stretch + hash(c, seed) + noise(q * 9, s * 0.6, c) * 0.12;
      const cell = Math.floor(v), f = v - cell, tall = long / stretch;
      const across = Math.min(q - from, to - q) * body, along = Math.min(f, 1 - f) * tall;
      const wide = (to - from) * body;
      const look = LOOK[kind], tone = 0.9 + hash(cell * 1.7 + c, seed + 5) * 0.18;
      const id = code(PART_OF[kind]);
      // Young tissue is blended from the colour of dividing cells.
      const young = dividing ? 0 : 1 - clamp(grown * 1.4);
      const blend = (a: RGB, b: RGB): RGB => (young ? [mix(a[0], b[0], young), mix(a[1], b[1], young), mix(a[2], b[2], young)] : a);

      if (tube && kind === 'xylem') {
        // A water pipe: thick side walls, rings of extra wall, no end walls to speak of.
        const t = ((q - from) / (to - from)) * 2 - 1;
        if (Math.abs(t) > 0.66) set(p, look.wall, (1.06 - 0.35 * Math.abs(Math.abs(t) - 0.82)) * fleck, 1, id);
        else {
          const band = (((y * 15 + t * 0.35 * (c % 2) + c * 0.4) % 1) + 1) % 1 < 0.34;
          if (band) set(p, [226, 128, 94], (1.08 - 0.4 * t * t) * fleck, 0.85, id);
          else set(p, look.lumen, (0.7 + 0.55 * t * t) * fleck, 0.15, id);
        }
        continue;
      }
      const corner = Math.min(wide, tall) * (kind === 'cortex' ? 0.42 : 0.24);
      const deep = rounded(across, along, corner);
      if (deep < 0 && kind === 'cortex') { set(p, GAP_COLOUR, fleck, 0, id); continue; }
      const edge = clamp((look.thick - deep) / 0.0035 + 0.5);
      // End walls of sieve tubes are pierced.
      const plate = tube && kind === 'phloem' && along < 0.018 && across > 0.004;
      if (plate) { const hole = Math.sin(q * body * 520) > 0.2; set(p, hole ? look.lumen : look.wall, fleck, hole ? 0.3 : 0.9, id); continue; }
      const inside = clamp((deep - look.thick) / (Math.min(wide, tall) * 0.38));
      const base = blend(look.lumen, LOOK.meristem.lumen), wall = blend(look.wall, LOOK.meristem.wall);
      let cr = mix(base[0], wall[0], edge), cg = mix(base[1], wall[1], edge), cb = mix(base[2], wall[2], edge);
      let k = tone * fleck * mix(1.2 - 0.3 * inside, 1, edge);
      // A thin dark seam where two walls meet.
      if (deep < 0.0028) k *= 0.76;
      // Dividing and young cells show a large nucleus.
      if ((dividing || (young > 0.4 && hash(cell, c) > 0.4)) && edge < 0.5) {
        const nx = (q - (from + to) / 2) * body - (hash(cell, c + 2) - 0.5) * wide * 0.2, ny = (f - 0.5) * tall;
        const size = Math.min(wide, tall) * (0.27 + 0.08 * hash(c, cell));
        const far = Math.hypot(nx, ny * 1.15) / size;
        if (hash(cell + 3, c + seed) > 0.93 && far < 1.35) {
          // Now and then a cell is caught dividing: dark threads instead of a round nucleus.
          if (Math.sin(nx * 900 + Math.sin(ny * 620) * 2.4) > 0.25 && Math.abs(ny) < size * 0.75) { cr = NUCLEUS[0]; cg = NUCLEUS[1]; cb = NUCLEUS[2]; k = fleck * 0.9; }
        } else if (far < 1) {
          const soft = clamp((1 - far) * 4);
          cr = mix(cr, NUCLEUS[0], soft); cg = mix(cg, NUCLEUS[1], soft); cb = mix(cb, NUCLEUS[2], soft);
          k = fleck * (0.85 + 0.4 * far * far);
        }
      } else if (edge < 0.2 && kind === 'cortex' && hash(cell, c + 13) > 0.62) {
        // Stored grains in some storage cells.
        const gx = ((q * body * 38 + hash(cell, 1) * 3) % 1) - 0.5, gy = ((y * 38 + hash(cell, 2) * 3) % 1) - 0.5;
        const far = Math.hypot(gx, gy);
        if (far < 0.34 && inside > 0.25 && hash(Math.floor(q * body * 38), Math.floor(y * 38)) > 0.45) { cr = 252; cg = 247; cb = 222; k = fleck * (1.08 - far); }
      }
      set(p, [cr, cg, cb], k, clamp(0.28 + 0.72 * edge - 0.2 * inside), id);
    }
  }
  return done();
}

/** The cells of the root cap: small, uneven, in curved layers. */
function capCell(set: ReturnType<typeof canvas>['set'], p: number, x: number, y: number, body: number, fleck: number) {
  const size = 0.078, gx = x / size, gy = y / (size * 0.78);
  let a = 9, b = 9, own = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = Math.floor(gx) + i, cy = Math.floor(gy) + j;
    const d = Math.hypot(cx + 0.15 + 0.7 * hash(cx, cy) - gx, cy + 0.15 + 0.7 * hash(cy, cx + 7) - gy);
    if (d < a) { b = a; a = d; own = hash(cx + 2, cy + 3); } else if (d < b) b = d;
  }
  const look = LOOK.cap;
  const edge = clamp((0.15 - (b - a)) / 0.08 + 0.5);
  // The seam between the cap and the root it covers.
  const seam = clamp((x - body) / 0.022);
  const k = (0.84 + own * 0.3) * fleck * mix(1.18 - 0.5 * clamp((0.55 - a) * 1.4), 1, edge) * (0.6 + 0.4 * seam);
  set(p, [mix(look.lumen[0], look.wall[0], edge), mix(look.lumen[1], look.wall[1], edge), mix(look.lumen[2], look.wall[2], edge)], k, 0.25 + 0.7 * edge, code('cap'));
}

/** The slice across the top of the root: a square picture whose middle is the middle of the root. */
export function paintSlice(size = 768): Painted {
  const { set, done } = canvas(size, size), grain = speckle(), half = size / 2, R = radius(TOP);
  const rings = [0, 0.045, 0.085, 0.125, 0.165, 0.205, 0.25, 0.29, 0.33, LAYER.stele, LAYER.endodermis, 0.53, 0.63, 0.73, 0.82, LAYER.cortex, 1.001];
  // Wide water vessels along each arm of the xylem, largest in the middle.
  const vessels: { x: number; y: number; r: number }[] = [{ x: 0, y: 0, r: 0.055 }];
  for (const arm of ARMS) {
    const a = (arm * Math.PI) / 180;
    for (const [q, r, off] of [[0.095, 0.045, 0], [0.17, 0.037, 0], [0.228, 0.025, 0.012], [0.232, 0.023, -0.026], [0.275, 0.018, 0.003], [0.3, 0.012, -0.015]] as const)
      vessels.push({ x: Math.sin(a) * q + Math.cos(a) * off, y: Math.cos(a) * q - Math.sin(a) * off, r });
  }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const p = j * size + i, x = (i + 0.5 - half) / half, z = (j + 0.5 - half) / half;
    const fleck = grain[(j & 255) * 256 + (i & 255)]!;
    const wander = noise(x * 13, z * 13, 4) * 0.011;
    const q = Math.min(1, Math.hypot(x, z));
    const deg = (Math.atan2(x, z) * 180) / Math.PI;
    const vessel = vessels.find((v) => Math.abs(v.x - x) < v.r && Math.hypot(v.x - x, v.y - z) < v.r);
    if (vessel) {
      const far = Math.hypot(vessel.x - x, vessel.y - z) / vessel.r;
      if (far < 0.68) set(p, LOOK.xylem.lumen, (0.45 + far * far * 0.9) * fleck, 0.05, code('xylem'));
      else set(p, LOOK.xylem.wall, (1.08 - Math.abs(far - 0.84) * 1.3) * fleck, 1, code('xylem'));
      continue;
    }
    let ring = 0;
    while (ring < rings.length - 2 && q + wander > rings[ring + 1]!) ring++;
    const from = rings[ring]!, to = rings[ring + 1]!, mid = (from + to) / 2;
    const around = Math.max(1, Math.round((Math.PI * 2 * mid) / ((to - from) * (from < LAYER.stele ? 1.05 : 1.1))));
    const v = ((deg / 360 + 1 + noise(x * 8, z * 8, 11) * 0.28 / around) * around + hash(ring, 5)) % around;
    const cell = Math.floor(v), f = v - cell;
    const across = Math.min(q + wander - from, to - q - wander) * R, along = Math.min(f, 1 - f) * ((Math.PI * 2 * mid) / around) * R;
    // A cell belongs wholly to one tissue, so tissue edges follow cell walls.
    const kind = layerAt(mid, ((cell + 0.5 - hash(ring, 5)) / around) * 360);
    const look = LOOK[kind], wide = (to - from) * R;
    const deep = rounded(across, along, wide * (kind === 'cortex' ? 0.46 : 0.25));
    const id = code(PART_OF[kind]);
    if (deep < 0 && kind === 'cortex') { set(p, GAP_COLOUR, fleck, 0, id); continue; }
    const thick = look.thick * 0.85;
    const edge = clamp((thick - deep) / 0.0032 + 0.5), inside = clamp((deep - thick) / (wide * 0.36));
    const k = (0.9 + hash(cell, ring) * 0.18) * fleck * mix(1.2 - 0.3 * inside, 1, edge) * (deep < 0.0025 ? 0.76 : 1);
    set(p, [mix(look.lumen[0], look.wall[0], edge), mix(look.lumen[1], look.wall[1], edge), mix(look.lumen[2], look.wall[2], edge)], k, clamp(0.28 + 0.72 * edge - 0.2 * inside), id);
  }
  return done();
}

/** The outside of the root: across goes round it, from one cut face to the other. */
export function paintSkin(w = 768, h = 1536): Painted {
  const { set, done } = canvas(w, h), grain = speckle();
  const count = 46, wallColour = rgb('#fffaea'), bodyColour = rgb('#e9ddba'), capWall = rgb('#e8c283'), capBody = rgb('#b57d3c');
  for (let j = 0; j < h; j++) {
    const y = TOP - ((j + 0.5) / h) * (TOP - TIP), R = radius(y), s = rows(y), long = length(y), round = R * ((360 - (GAP[1] - GAP[0])) * Math.PI) / 180;
    for (let i = 0; i < w; i++) {
      const p = j * w + i, u = (i + 0.5) / w, fleck = grain[(j & 255) * 256 + (i & 255)]!;
      const x = u * count + noise(u * 30, y * 2.2, 8) * 0.18, c = Math.floor(x), fx = x - c;
      const tip = clamp((ZONE.capTop - 0.2 - y + noise(u * 14, y * 5, 2) * 0.22) / 0.2);
      // The cap is made of small cells; higher up the surface cells are long.
      const v = (tip > 0.5 ? y * 17 : s * 0.8) + hash(c, 23), cell = Math.floor(v), f = v - cell;
      const wide = (round / count), tall = tip > 0.5 ? 1 / 17 : long / 0.8;
      const deep = rounded(Math.min(fx, 1 - fx) * wide, Math.min(f, 1 - f) * tall, Math.min(wide, tall) * 0.35);
      const edge = clamp((0.007 - deep) / 0.005 + 0.5);
      const streak = 1 + noise(u * 150, y * 0.7, 5) * 0.06 + noise(u * 8, y * 1.4, 1) * 0.07;
      const colour = [0, 1, 2].map((k) => mix(mix(bodyColour[k]!, wallColour[k]!, edge), mix(capBody[k]!, capWall[k]!, edge), tip));
      const k = (0.93 + hash(cell, c) * 0.12) * fleck * streak * (deep < 0.002 ? 0.9 : 1);
      set(p, colour, k, clamp(0.4 + 0.4 * edge + noise(u * 90, y * 24, 6) * 0.2), code(y < ZONE.capTop - 0.2 ? 'cap' : 'epidermis'));
    }
  }
  return done();
}
