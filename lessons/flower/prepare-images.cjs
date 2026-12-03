/** Web images from the downloaded originals (credits in content.ts).  node lessons/flower/prepare-images.cjs raw/flower
 *  Crops: cut-flower, ovary, pollen and tube lose the scale bar burned into the picture (the lesson draws its own,
 *  of the same length); the rest are trimmed to the flower. The female papaya photo is not used (see NOTES.md). */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const HIBISCUS = 'whole-bisexual-flower-with-its-parts-hibiscus.jpg';
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['hibiscus', HIBISCUS, [500, 360, 3500, 2480], 1500],
  ['hibiscus-close', HIBISCUS, [1300, 450, 1750, 2250], 900],
  ['cut-flower', 'flower-cut-lengthwise-ovary-and-ovules.jpg', [0, 0, 1809, 2600], 1000],
  ['ovary', 'ovary-cross-section-with-ovule.jpg', [0, 0, 3751, 2150], 1500],
  ['pollen', 'pollen-grains.jpg', [0, 0, 3752, 2150], 1500],
  ['tube', 'pollen-tube.jpg', [0, 0, 3748, 2150], 1500],
  ['bees', 'insect-pollination.jpg', [850, 650, 2100, 1800], 1200],
  ['maize', 'wind-pollination.jpg', null, 1200],
  ['papaya-male', 'unisexual-flower-male-papaya.jpg', [550, 0, 3100, 3456], 1000],
];
fs.mkdirSync(path.join(__dirname, 'public', 'img'), { recursive: true });
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    // rotate() first applies the camera's "which way up" note, so crops are measured on the upright picture.
    let image = sharp(await sharp(path.join(raw, file)).rotate().toBuffer());
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
