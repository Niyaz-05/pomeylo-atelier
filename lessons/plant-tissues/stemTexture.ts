/**
 * Paints the cut faces of the stem model cell by cell, so that each tissue shows its own kind of cells:
 * size, wall thickness and shape. Each picture comes with a height picture (walls stand out) and a map
 * of which tissue every point belongs to, used for tapping and for lighting one tissue.
 */
import { dice, noise } from '../../src/engine/three/organic';
import { STEM_PARTS, type StemId } from './content';
import { BUNDLES, LAYER, bundleWidth, tissueAt } from './section';

/** The number a tissue carries in the map (0 is none). */
export const code = (id: StemId) => STEM_PARTS.findIndex((p) => p.id === id) + 1;
export interface Painted { colour: HTMLCanvasElement; height: HTMLCanvasElement; ids: Uint8Array; w: number; h: number }

type Kind = Exclude<StemId, 'parenchyma'> | 'cortex' | 'pith';
interface Style {
  wall: string; lumen: string;
  /** Distance between cells, in pixels, and how much longer than wide they are on a lengthwise face. */
  gap: number; long: number;
  /** Thickness of an even wall, in pixels. */
  thin?: number;
  /** For cells with thick walls: the radius of the open middle, as a share of the cell spacing. */
  open?: number;
}
const STYLE: Record<Kind, Style> = {
  epidermis: { wall: '#4f7326', lumen: '#a8c460', gap: 24, long: 2.2, thin: 4.6 },
  collenchyma: { wall: '#dcedb2', lumen: '#5f8c3a', gap: 27, long: 4, open: 0.37 },
  cortex: { wall: '#dde8b4', lumen: '#8cab5e', gap: 43, long: 1.6, thin: 3.2 },
  pith: { wall: '#f4f1d2', lumen: '#c3c88f', gap: 68, long: 1.2, thin: 3.4 },
  sclerenchyma: { wall: '#d09a4e', lumen: '#4c2d10', gap: 23, long: 8, open: 0.2 },
  phloem: { wall: '#d2ecdc', lumen: '#3f8c7a', gap: 18, long: 4.5, thin: 2.6 },
  cambium: { wall: '#fff0ae', lumen: '#d3b03e', gap: 13, long: 4, thin: 2.4 },
  xylem: { wall: '#e4a07c', lumen: '#8a4130', gap: 21, long: 4.5, thin: 5 },
};
const tissueOf = (k: Kind): StemId => (k === 'cortex' || k === 'pith' ? 'parenchyma' : k);
const kindAt = (r: number, angle: number): Kind => { const t = tissueAt(r, angle); return t === 'parenchyma' ? (r < 0.5 ? 'pith' : 'cortex') : t; };

const parsed = new Map<string, [number, number, number]>();
const rgb = (hex: string) => parsed.get(hex) ?? parsed.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]).get(hex)!;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Writes one opaque pixel. */
const put = (data: Uint8ClampedArray, p: number, r: number, g: number, b: number) => { const i = p * 4; data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255; };

interface Seed { x: number; y: number; kind: Kind }

/** Colours every pixel from the two nearest cell middles: near the line between them lies a wall. */
function paint(w: number, h: number, seeds: Seed[], lengthwise: boolean, scale: number): Painted & { image: ImageData; relief: ImageData } {
  const first = new Float32Array(w * h).fill(1e9), second = new Float32Array(w * h).fill(1e9), owner = new Int32Array(w * h).fill(-1);
  seeds.forEach((s, i) => {
    const st = STYLE[s.kind], gap = st.gap * scale, long = lengthwise ? st.long : 1, rx = gap * 1.7, ry = gap * long * 1.7;
    for (let y = Math.max(0, Math.floor(s.y - ry)); y < Math.min(h, s.y + ry); y++) {
      for (let x = Math.max(0, Math.floor(s.x - rx)); x < Math.min(w, s.x + rx); x++) {
        const dx = x - s.x, dy = (y - s.y) / long, d = Math.sqrt(dx * dx + dy * dy), p = y * w + x;
        if (d < first[p]!) { second[p] = first[p]!; first[p] = d; owner[p] = i; } else if (d < second[p]!) second[p] = d;
      }
    }
  });
  const colour = document.createElement('canvas'), height = document.createElement('canvas');
  colour.width = height.width = w; colour.height = height.height = h;
  const image = new ImageData(w, h), relief = new ImageData(w, h), ids = new Uint8Array(w * h);
  const tones = seeds.map((_, i) => 0.88 + ((i * 73) % 29) / 29 * 0.22);
  const colours = new Map(Object.values(STYLE).map((st) => [st, [rgb(st.wall), rgb(st.lumen)] as const]));
  // A patch of mottling, repeated over the picture.
  const speckle = new Float32Array(256 * 256).map((_, i) => 1 + noise((i % 256) * 0.11, Math.floor(i / 256) * (lengthwise ? 0.04 : 0.11), 3) * 0.09);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x, i = owner[p]!;
    const seed = seeds[i];
    if (!seed) { put(image.data, p, 60, 80, 40); put(relief.data, p, 0, 0, 0); continue; }
    // A cell belongs wholly to one tissue, so tissue edges follow cell walls.
    const st = STYLE[seed.kind], gap = st.gap * scale;
    const edge = second[p]! - first[p]!;
    let wall = clamp(((st.thin ?? 4) * scale - edge) / 1.6 + 0.5), deep = clamp((edge - (st.thin ?? 4) * scale) / (gap * 0.45));
    if (st.open) {
      const rim = st.open * gap * (0.85 + 0.3 * tones[i]! - 0.2);
      wall = Math.max(clamp((first[p]! - rim) / 1.8 + 0.5), clamp((2.4 * scale - edge) / 1.6 + 0.5));
      deep = clamp((rim - first[p]!) / (rim * 0.7));
    }
    const [a, b] = colours.get(st)!;
    const grain = speckle[(y & 255) * 256 + (x & 255)]!;
    // Inside a cell the colour is paler near the wall and deeper in the middle.
    const inner = 1.2 - 0.28 * deep;
    // Where cells meet, a darker seam marks the join between the two walls.
    const seam = wall > 0.5 ? 1 - 0.26 * clamp((1.5 * scale - edge) / 1.2 + 0.3) : 1;
    const ka = wall * seam * tones[i]! * grain, kb = inner * (1 - wall) * tones[i]! * grain;
    put(image.data, p, a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb);
    const lift = 255 * clamp(0.25 + 0.75 * wall - 0.25 * deep);
    put(relief.data, p, lift, lift, lift);
    ids[p] = code(tissueOf(seed.kind));
  }
  return { colour, height, ids, w, h, image, relief };
}
function finish(p: ReturnType<typeof paint>): Painted {
  p.colour.getContext('2d')!.putImageData(p.image, 0, 0);
  p.height.getContext('2d')!.putImageData(p.relief, 0, 0);
  return { colour: p.colour, height: p.height, ids: p.ids, w: p.w, h: p.h };
}
/** Paints one point of a vessel or tube over the cells. */
function dot(p: ReturnType<typeof paint>, x: number, y: number, hex: string, lift: number, id: StemId, shade = 1) {
  const i = y * p.w + x, c = rgb(hex);
  put(p.image.data, i, c[0] * shade, c[1] * shade, c[2] * shade);
  put(p.relief.data, i, lift, lift, lift);
  p.ids[i] = code(id);
}

/** Jittered rows of cell middles for one kind of cell, kept where that kind belongs. */
function seedsFor(w: number, h: number, scale: number, lengthwise: boolean, kindAtPixel: (x: number, y: number) => Kind | null) {
  const seeds: Seed[] = [], d = dice(11);
  for (const kind of Object.keys(STYLE) as Kind[]) {
    const gx = STYLE[kind].gap * scale, gy = gx * (lengthwise ? STYLE[kind].long : 0.87);
    for (let row = -1, y = -gy; y < h + gy; y += gy, row++) {
      for (let x = (row & 1) * gx * 0.5 - gx; x < w + gx; x += gx) {
        const sx = x + (d() - 0.5) * gx * 0.55, sy = y + (d() - 0.5) * gy * 0.55;
        if (kindAtPixel(Math.min(w - 1, Math.max(0, sx)), Math.min(h - 1, Math.max(0, sy))) === kind) seeds.push({ x: sx, y: sy, kind });
      }
    }
  }
  return seeds;
}

/** The slice across the stem: a square picture whose middle is the middle of the stem. */
export function paintSlice(size = 1280): Painted {
  const half = size / 2, scale = size / 1536;
  const at = (x: number, y: number): Kind | null => {
    const dx = (x - half) / half, dz = (y - half) / half, r = Math.hypot(dx, dz);
    return r > 1.02 ? null : kindAt(Math.min(1, r), (Math.atan2(dx, dz) * 180) / Math.PI);
  };
  // Rings of cells give the two outer layers their neat rows.
  const seeds = seedsFor(size, size, scale, false, at).filter((s) => s.kind !== 'epidermis' && s.kind !== 'collenchyma');
  const d = dice(5);
  for (const [kind, r] of [['epidermis', 0.977], ['collenchyma', 0.938], ['collenchyma', 0.909], ['collenchyma', 0.882]] as const) {
    const n = Math.round((Math.PI * 2 * r * half) / (STYLE[kind].gap * scale));
    for (let i = 0; i < n; i++) {
      const a = ((i + (r * 37) % 1 + (d() - 0.5) * 0.35) / n) * Math.PI * 2, q = (r + (d() - 0.5) * 0.007) * half;
      seeds.push({ x: half + Math.sin(a) * q, y: half + Math.cos(a) * q, kind });
    }
  }
  const p = paint(size, size, seeds, false, scale);
  // Wide water vessels in the xylem of every bundle, largest towards the cambium side of the middle.
  const dv = dice(29);
  for (const angle of BUNDLES) {
    const a = (angle * Math.PI) / 180, placed: [number, number, number][] = [];
    for (let k = 0; k < 90 && placed.length < 11; k++) {
      const r = LAYER.inner + 0.02 + dv() * (LAYER.xylem - LAYER.inner - 0.045);
      const side = (dv() - 0.5) * 2 * bundleWidth(r) * 0.78;
      const big = (11 + 21 * clamp((r - LAYER.inner) / 0.18) * (0.5 + dv() * 0.5)) * scale;
      const cx = half + (Math.sin(a) * r + Math.cos(a) * side) * half, cy = half + (Math.cos(a) * r - Math.sin(a) * side) * half;
      if (placed.some(([x, y, s]) => Math.hypot(x - cx, y - cy) < (s + big) * 1.18)) continue;
      placed.push([cx, cy, big]);
      const outer = big * 1.28;
      for (let y = Math.floor(cy - outer); y <= cy + outer; y++) for (let x = Math.floor(cx - outer); x <= cx + outer; x++) {
        const q = Math.hypot(x - cx, y - cy);
        if (x < 0 || y < 0 || x >= size || y >= size || q > outer) continue;
        if (q < big) dot(p, x, y, '#6a2f22', 30, 'xylem', 0.45 + 0.75 * (q / big) ** 3);
        else dot(p, x, y, '#efb48e', 255, 'xylem', 1 - 0.18 * Math.abs((q - big) / (outer - big) - 0.45));
      }
    }
  }
  return finish(p);
}

/** One lengthwise cut face: across is the distance from the middle (0 to 1), down is along the stem. */
export function paintFace(angle: number, w = 640, h = 960): Painted {
  const scale = w / 768;
  const at = (x: number) => kindAt(x / w, angle);
  const p = paint(w, h, seedsFor(w, h, scale, true, at), true, scale);
  const pipe = (centre: number, half: number, id: StemId, shadeAt: (x: number, y: number) => [string, number, number]) => {
    for (let y = 0; y < h; y++) {
      const mid = centre * w + noise(y * 0.006, centre * 40, 1) * 3;
      for (let x = Math.floor(mid - half); x <= mid + half; x++) { const [hex, lift, shade] = shadeAt((x - mid) / half, y); dot(p, x, y, hex, lift, id, shade); }
    }
  };
  // Xylem vessels: tubes held open by rings and spiral bands.
  ([[0.405, 10, 30, 0], [0.45, 17, 46, 0.5], [0.505, 23, 38, 0], [0.557, 15, 27, 0.35]] as const).forEach(([centre, half, step, slant]) =>
    pipe(centre, half * scale, 'xylem', (u, y) => {
      if (Math.abs(u) > 0.78) return ['#f0b590', 255, 1.05 - 0.25 * Math.abs(u)];
      const band = ((y + u * half * slant * 2) % step + step) % step < step * 0.3;
      return band ? ['#dc8f6c', 220, 1.05 - 0.3 * u * u] : ['#73362a', 50, 0.65 + 0.5 * u * u];
    }));
  // Sieve tubes of the phloem: long cells with end walls full of holes.
  ([[0.65, 12, 0], [0.69, 10, 130]] as const).forEach(([centre, half, shift]) =>
    pipe(centre, half * scale, 'phloem', (u, y) => {
      if (Math.abs(u) > 0.76) return ['#e4f6ea', 245, 1];
      const plate = (y + shift) % 250 < 9;
      if (plate) return (Math.round(u * 9) + Math.round(y / 3)) % 3 === 0 ? ['#2f6c5e', 70, 1] : ['#eef8de', 235, 1];
      return ['#58a590', 90, 0.82 + 0.3 * u * u];
    }));
  return finish(p);
}

/** The outside of the stem: long green surface cells and faint ridges. */
export function paintSkin(w = 768, h = 384): Painted {
  const p = paint(w, h, seedsFor(w, h, 0.55, true, () => 'epidermis'), true, 0.55);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const ridge = 1 + noise(x * 0.09, y * 0.004, 7) * 0.2 + noise(x * 0.015, y * 0.012, 2) * 0.14;
    for (let c = 0; c < 3; c++) p.image.data[i + c] = Math.min(255, (p.image.data[i + c]! * 0.5 + [96, 128, 52][c]! * 0.5) * ridge);
  }
  return finish(p);
}

