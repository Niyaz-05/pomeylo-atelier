/** Web images from the downloaded originals (credits in content.ts).
 *  node lessons/skin/prepare-images.cjs raw/skin */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const OUT = path.join(__dirname, 'public', 'img');
(async () => {
  const save = async (name, file, crop) => {
    let image = sharp(path.join(raw, file));
    if (crop) image = image.extract(crop);
    const info = await image.resize(1600, null).webp({ quality: 84 }).toFile(path.join(OUT, name + '.webp'));
    console.log(name, info.width, info.height);
  };
  await save('layers', 'touch-receptor-near-the-surface-meissner-beyond-the-book.jpg');
  await save('oil', 'oil-gland-and-hair-follicle.jpg');
  // The bottom bar of words on the original is cut off.
  await save('sweat', 'sweat-gland-section.jpg', { left: 0, top: 0, width: 2481, height: 2240 });
  await save('pressure', 'deep-pressure-receptor-pacinian-beyond-the-book.jpg');
})();
