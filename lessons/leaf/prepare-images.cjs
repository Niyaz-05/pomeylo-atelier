/** Turns the downloaded originals (credits are in src/leaf/content.ts) into the web images in public/img.
 *  usage: node lessons/leaf/prepare-images.cjs <folder that holds img/> */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
if (!raw) throw new Error('give the folder that holds img/');
const out = path.join(__dirname, 'public', 'img');

/** Flatbed scans of whole leaves with a millimetre ruler along the bottom: `pxPerMm` was measured on that ruler. */
const SCANS = [
  { from: 'lilac-top.jpg', to: 'leaf-top', rulerFrom: 1535, pxPerMm: 11 },
  { from: 'lilac-under.jpg', to: 'leaf-under', rulerFrom: 1575, pxPerMm: 11 },
  { from: 'grass.jpg', to: 'grass', rulerFrom: 5610, pxPerMm: 21.4 },
];

/** Removes the white scanner background: leaf is what is clearly coloured or dark. Colours are left as scanned. */
async function cutOut({ from, to, rulerFrom, pxPerMm }) {
  const { data, info } = await sharp(path.join(raw, 'img', from)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w } = info, h = Math.min(info.height, rulerFrom);
  const alpha = Buffer.alloc(w * h);
  let left = w, right = 0, top = h, bottom = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3, r = data[i], g = data[i + 1], b = data[i + 2];
    const colour = Math.max(r, g, b) - Math.min(r, g, b);
    const dark = (190 - Math.max(r, g, b)) / 30;
    const a = Math.max(0, Math.min(1, Math.max((colour - 22) / 22, dark)));
    alpha[y * w + x] = Math.round(a * 255);
    if (a > 0.5) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); }
  }
  const box = { left, top, width: right - left + 1, height: bottom - top + 1 };
  const rgba = Buffer.alloc(w * h * 4);
  // Trim two pixels off the outline, which are part leaf and part white paper and would show as a pale rim.
  const trim = Math.round(info.width / 640);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let least = 255;
    for (let dy = -trim; dy <= trim && least; dy++) for (let dx = -trim; dx <= trim; dx++) least = Math.min(least, alpha[Math.min(h - 1, Math.max(0, y + dy)) * w + Math.min(w - 1, Math.max(0, x + dx))]);
    const p = y * w + x;
    data.copy(rgba, p * 4, p * 3, p * 3 + 3);
    rgba[p * 4 + 3] = least;
  }
  const height = to === 'grass' ? box.height : Math.min(box.height, 1200); // the grass blade keeps full detail for its close-up
  const result = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extract(box).resize({ height }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(out, to + '.webp'));
  console.log(to, result.width, result.height, 'length', Math.round(box.height / pxPerMm), 'mm, width', Math.round(box.width / pxPerMm), 'mm');
}

(async () => {
  for (const scan of SCANS) await cutOut(scan);
  for (const [from, to, width] of [['dicot.jpg', 'slice-dicot', 2400], ['monocot.jpg', 'slice-monocot', 2400], ['stomata.jpg', 'slice-close', 2400], ['chloro-cells.png', 'cells', 1500], ['chloro-tem.png', 'chloroplast', 680], ['banana.jpg', 'banana', 1100], ['stomata-surface.jpg', 'stomata-surface', 1800], ['maize-bar.jpg', 'maize-bar', 2080], ['lily-bar.jpg', 'lily-bar', 2080]]) {
    const info = await sharp(path.join(raw, 'img', from)).resize({ width, withoutEnlargement: true }).flatten({ background: '#101510' }).webp({ quality: 84 }).toFile(path.join(out, to + '.webp'));
    console.log(to, info.width, info.height, Math.round(info.size / 1024) + ' KB');
  }
})();
