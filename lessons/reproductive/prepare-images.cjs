/** Web images from the downloaded originals (credits in content.ts).  node lessons/reproductive/prepare-images.cjs raw/reproductive
 *  Crops: egg (the laboratory tools at both sides are cut off); testis (the part with one tube wall). Nothing is retouched. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['sperm', 'sperm-cells.jpg', [0, 100, 2272, 1500], 1500],
  ['egg', 'ovum-single-egg-cell.jpg', [335, 235, 525, 525], 800],
  ['ovary', 'ovary-section-with-egg-in-a-follicle.jpg', null, 1500],
  ['testis', 'testis-section-where-sperm-are-made.jpg', [0, 0, 2312, 2400], 1100],
  ['tube', 'fallopian-tube-section.jpg', null, 1300],
  ['lining', 'uterus-lining-section.jpg', null, 1600],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    let image = sharp(await sharp(path.join(raw, file)).rotate().toBuffer());
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
