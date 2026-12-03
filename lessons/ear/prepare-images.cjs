/** Web images from the downloaded originals (credits in content.ts).  node lessons/ear/prepare-images.cjs raw/ear
 *  Crops: eardrum (less black surround); cochlea (the slide viewer's toolbar, zoom buttons and small overview are cut off);
 *  hair-cells (only panel A of a five-panel research figure, above its scale bar). Nothing else is retouched. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['eardrum', 'eardrum.jpg', [150, 110, 2060, 2060], 1000],
  ['ossicles', 'three-small-bones-ossicles.jpg', null, 912],
  ['cochlea', 'cochlea-section.jpg', [108, 99, 1264, 870], 1264],
  ['hair-cells', 'hearing-receptor-cells.png', [0, 0, 625, 764], 625],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    let image = sharp(path.join(raw, file));
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 86 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
