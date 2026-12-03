/** Web images from the downloaded originals (credits in content.ts).  node lessons/seed/prepare-images.cjs raw/seed
 *  Crops: pod (the table round it), wind (one picture, the middle right, out of a collage of nine), burr (the dog's head,
 *  so that the burr can be seen). The others are only resized. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['peanut', 'opened-seed-with-embryo-radicle-plumule-cotyledon.jpg', null, 1600],
  ['broadbean', 'whole-seed-and-seed-coat-broad-bean.jpg', null, 1600],
  ['gram', 'germinating-gram-radicle-emerging.jpg', null, 1600],
  ['capsella', 'seed-under-the-microscope.jpg', null, 1600],
  ['stages', 'germination-stages-seed-to-seedling.jpg', null, 1800],
  ['pod', 'fruit-with-seeds-ovary-and-ovules-after-fertilisation.jpg', [230, 220, 2480, 700], 1500],
  ['wind', 'dispersal-by-wind.jpg', [3435, 1100, 1637, 1000], 1500],
  ['burr', 'dispersal-by-animals.jpg', [250, 550, 1750, 1450], 1500],
  ['coconut', 'dispersal-by-water.jpg', null, 1050],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    // rotate() first applies the camera's "which way up" note, so crops are measured on the upright picture.
    let image = sharp(await sharp(path.join(raw, file)).rotate().flatten().toBuffer());
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
