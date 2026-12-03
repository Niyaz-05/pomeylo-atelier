/** Web images from the downloaded originals (credits in content.ts).  node lessons/cell-division/prepare-images.cjs raw/cell-division
 *
 *  Three photos carry a scale bar drawn into the picture by their author. Its length is measured here (and
 *  printed, for content.ts), then it is painted out, because the lesson draws a scale bar of the same length
 *  that stays right when the picture is zoomed.
 *  The binary fission photo is not used (see NOTES.md). */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
if (!raw) throw new Error('give the folder that holds the originals');
const out = path.join(__dirname, 'public', 'img');

/** Reads a picture, measures the black bar inside `box` and fills the bar and its lettering from around them. */
async function clean(file, box, { dark, grow }) {
  const { data, info } = await sharp(path.join(raw, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, channels: c } = info;
  const [left, top, width, height] = box;
  const black = (x, y) => { const i = (y * w + x) * c; return Math.max(data[i], data[i + 1], data[i + 2]) < dark; };
  let bar = 0;
  for (let y = top; y < top + height; y++) for (let x = left, run = 0; x < left + width; x++) { run = black(x, y) ? run + 1 : 0; bar = Math.max(bar, run); }
  const mask = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!black(left + x, top + y)) continue;
    for (let dy = -grow; dy <= grow; dy++) for (let dx = -grow; dx <= grow; dx++) {
      const X = x + dx, Y = y + dy;
      if (X > 0 && Y > 0 && X < width - 1 && Y < height - 1 && dx * dx + dy * dy <= grow * grow) mask[Y * width + X] = 1;
    }
  }
  const holes = [];
  for (let i = 0; i < mask.length; i++) if (mask[i]) holes.push(i);
  // Each hole starts as a mix of the nearest untouched pixels up, down, left and right, then is smoothed.
  const value = new Float32Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let k = 0; k < 3; k++) value[(y * width + x) * 3 + k] = data[((top + y) * w + left + x) * c + k];
  for (const i of holes) {
    const x = i % width, y = (i / width) | 0, sum = [0, 0, 0];
    let total = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let X = x, Y = y, n = 0;
      do { X += dx; Y += dy; n++; } while (X >= 0 && Y >= 0 && X < width && Y < height && mask[Y * width + X]);
      if (X < 0 || Y < 0 || X >= width || Y >= height) continue;
      for (let k = 0; k < 3; k++) sum[k] += data[((top + Y) * w + left + X) * c + k] / n;
      total += 1 / n;
    }
    for (let k = 0; k < 3; k++) value[i * 3 + k] = sum[k] / total;
  }
  for (let pass = 0; pass < 60; pass++) for (const i of holes) for (let k = 0; k < 3; k++) value[i * 3 + k] = (value[(i - 1) * 3 + k] + value[(i + 1) * 3 + k] + value[(i - width) * 3 + k] + value[(i + width) * 3 + k]) / 4;
  // A little grain, so the filled place is not smoother than the photograph round it.
  let seed = 7;
  for (const i of holes) { seed = (seed * 48271) % 2147483647; const g = (seed / 2147483647 - 0.5) * 7; for (let k = 0; k < 3; k++) data[((top + ((i / width) | 0)) * w + left + (i % width)) * c + k] = Math.max(0, Math.min(255, Math.round(value[i * 3 + k] + g))); }
  console.log(file, 'scale bar', bar, 'px of the original');
  return () => sharp(data, { raw: { width: w, height: info.height, channels: c } });
}

const save = async (image, to, quality = 85) => { const i = await image.webp({ quality }).toFile(path.join(out, to + '.webp')); console.log(to, i.width, i.height, Math.round(i.size / 1024) + ' KB'); };
/** A square round a point of the original, turned if asked (a microscope picture has no right way up). */
const square = async (image, to, [x, y], side, turn = 0, size = 560) => {
  const cut = await image.extract({ left: Math.round(x - side / 2), top: Math.round(y - side / 2), width: side, height: side }).png().toBuffer();
  await save(sharp(cut).rotate(turn).resize(Math.min(size, side)), to);
};
const file = (name) => path.join(raw, name);

(async () => {
  const onion = await clean('onion-root-tip-showing-stages-of-mitosis.jpg', [100, 2140, 1320, 190], { dark: 70, grow: 11 });
  await save(onion().resize({ width: 1875 }), 'onion');
  // For the microscope page the left edge is cut off, so that no label lies under the zoom buttons of a phone.
  const wide = await onion().resize({ width: 1875 }).png().toBuffer();
  await save(sharp(wide).extract({ left: 250, top: 0, width: 1625, height: 1200 }), 'onion-slide');
  await square(onion(), 'm-rest', [1950, 712], 560);
  await square(onion(), 'm-prophase', [895, 640], 660);
  await square(onion(), 'm-metaphase', [3180, 755], 560, 90);
  await square(onion(), 'm-anaphase', [3125, 1362], 520);
  await square(onion(), 'm-telophase', [2832, 1030], 480, 90);

  const lily = await clean('meiosis-in-lily-pollen-mother-cells.jpg', [120, 2180, 580, 160], { dark: 60, grow: 11 });
  await save(lily().resize({ width: 1875 }), 'meiosis');
  await square(lily(), 'i-metaphase', [1475, 530], 1060);
  await square(lily(), 'i-anaphase', [2840, 590], 1180, 90);
  await square(lily(), 'i-telophase', [945, 1665], 1400, 90);

  const anther = await clean('four-cells-after-meiosis-pollen-tetrads.jpg', [1005, 835, 185, 40], { dark: 60, grow: 4 });
  // This bar lies across fine detail, so its strip is cut off instead of painted over.
  await save(anther().extract({ left: 0, top: 0, width: 1200, height: 834 }), 'anther', 90);
  // A very small piece of the picture, enlarged here with a better filter than a browser uses.
  const four = await anther().extract({ left: 250, top: 258, width: 100, height: 100 }).png().toBuffer();
  await save(sharp(four).resize(400), 'tetrad', 90);

  await save(sharp(file('root-tip-dividing-zone-low-power-also-plant-tissues-and-root.jpg')).resize({ width: 1800 }), 'root');
  await save(sharp(file('multiple-fission-plasmodium-schizont.jpg')).extract({ left: 660, top: 420, width: 1500, height: 1100 }), 'plasmodium', 88);
  await square(sharp(file('multiple-fission-plasmodium-schizont.jpg')), 'schizont', [1440, 945], 520);
  // White margins at the sides, so that a wide screen does not cut off the top and bottom rows.
  const sheet = await sharp(file('human-chromosomes.png')).flatten({ background: '#fff' }).resize({ width: 1542 }).png().toBuffer();
  await save(sharp(sheet).extend({ left: 220, right: 220, background: '#fff' }), 'chromosomes', 88);
  const cancer = () => sharp(file('cancer-beside-normal-tissue.jpg'));
  await save(cancer().extract({ left: 0, top: 1300, width: 1250, height: 1250 }).resize(1000), 'bowel-normal');
  await save(cancer().extract({ left: 2650, top: 650, width: 1500, height: 1500 }).resize(1000), 'bowel-cancer');
})();
