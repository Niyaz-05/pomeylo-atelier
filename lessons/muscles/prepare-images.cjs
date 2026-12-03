/** Web images from the downloaded originals (credits in content.ts). Run from the project folder:
 *    node lessons/muscles/prepare-images.cjs
 *  Striped fibres and smooth muscle sit in the animal tissues raw folder, cardiac muscle in the heart one. */
const path = require('path');
const sharp = require('sharp');
const raw = path.resolve(__dirname, '../../raw');
const out = path.join(__dirname, 'public', 'img');
const PHOTOS = {
  bundles: ['muscles/striated-skeletal-muscle', 1920], fibres: ['animal-tissues/striated-skeletal-muscle', 1920],
  smooth: ['animal-tissues/smooth-muscle', 1920], cardiac: ['heart/muscle', 1920], 'flexed-arm': ['muscles/muscle-at-work-flexed-upper-arm', 900],
};
(async () => {
  for (const [name, [file, width]] of Object.entries(PHOTOS)) await sharp(path.join(raw, file + '.jpg')).resize({ width }).webp({ quality: 84 }).toFile(path.join(out, name + '.webp'));
})();
