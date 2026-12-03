/** Web images from the downloaded originals (credits in content.ts).
 *    node lessons/animal-tissues/prepare-images.cjs raw/animal-tissues raw/heart
 *  Cardiac muscle and blood sit in the heart lesson's raw folder. Crops are given in the pixels of the 1920-wide web image. */
const path = require('path');
const sharp = require('sharp');
const [raw, heart] = process.argv.slice(2);
if (!heart) throw new Error('give the folders raw/animal-tissues and raw/heart');
const out = path.join(__dirname, 'public', 'img');
const PHOTOS = {
  squamous: [raw, 'epithelium-flat-squamous'], columnar: [raw, 'epithelium-cube-and-column-shaped'], skeletal: [raw, 'striated-skeletal-muscle'],
  smooth: [raw, 'smooth-muscle'], cardiac: [heart, 'muscle'], blood: [heart, 'blood'], cartilage: [raw, 'cartilage'], bone: [raw, 'bone'],
  neuron: [raw, 'nerve-cell'], fat: [raw, 'optional-fat-adipose-tissue'],
};
/** [file, photo, left, top, width, height]: sides of the comparisons, then the pictures to identify. */
const { compare, identify } = require('./crops.json');
const CROPS = [...compare, ...identify];
(async () => {
  for (const [name, [folder, file]] of Object.entries(PHOTOS)) await sharp(path.join(folder, file + '.jpg')).resize({ width: 1920 }).webp({ quality: 84 }).toFile(path.join(out, name + '.webp'));
  for (const [name, photo, left, top, width, height] of CROPS) {
    // Cut from the original, which is sharper than the web image.
    const [folder, file] = PHOTOS[photo], from = path.join(folder, file + '.jpg');
    const k = (await sharp(from).metadata()).width / 1920;
    await sharp(from).extract({ left: Math.round(left * k), top: Math.round(top * k), width: Math.round(width * k), height: Math.round(height * k) })
      .resize({ width: 900 }).webp({ quality: 86 }).toFile(path.join(out, name + '.webp'));
  }
})();
