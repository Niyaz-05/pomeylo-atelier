/** Web images from the downloaded originals (credits in content.ts).  node lessons/heart/prepare-images.cjs raw/heart */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const out = path.join(__dirname, 'public', 'img');
(async () => {
  for (const name of ['muscle', 'vessels', 'capillary', 'blood']) await sharp(path.join(raw, name + '.jpg')).webp({ quality: 84 }).toFile(path.join(out, name + '.webp'));
  // The two vessels of one slide, side by side for the comparison.
  await sharp(path.join(raw, 'vessels.jpg')).extract({ left: 250, top: 340, width: 760, height: 720 }).webp({ quality: 88 }).toFile(path.join(out, 'artery.webp'));
  await sharp(path.join(raw, 'vessels.jpg')).extract({ left: 980, top: 280, width: 760, height: 720 }).webp({ quality: 88 }).toFile(path.join(out, 'vein.webp'));
})();
