/** Web images from the downloaded originals (credits in content.ts).  node lessons/microbes/prepare-images.cjs raw/microbes
 *  Crops: lactobacillus (the clear middle of the eyepiece view), rhizopus (the eyepiece circle, without the typed caption),
 *  paramecium, spirogyra and virus (the scale bar burned into the picture is cut off; the lesson draws its own, of the
 *  same length), nodules (the roots). */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['lactobacillus', 'bacteria-from-curd-or-yoghurt-lactobacillus.jpg', [850, 1050, 1580, 1600], 1200],
  ['yeast', 'yeast-one-celled-fungus.jpg', null, 1200],
  ['rhizopus', 'bread-mould-threads-and-spore-cases-many-celled-fungus.jpg', [300, 240, 570, 548], 1100],
  ['paramecium', 'protozoa.jpg', [0, 0, 3751, 2150], 1500],
  ['spirogyra', 'microalga-spirogyra.jpg', [0, 0, 3749, 2150], 1500],
  ['virus', 'virus-no-cell-structure.png', [0, 0, 888, 535], 888],
  ['curd', 'curd.jpg', null, 1500],
  ['dough', 'risen-dough.jpg', null, 1500],
  ['bread', 'bread-mould-on-bread.jpg', null, 1500],
  ['nodules', 'root-nodules-rhizobium-also-for-the-root-lesson.jpg', [0, 0, 2448, 2250], 1200],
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
