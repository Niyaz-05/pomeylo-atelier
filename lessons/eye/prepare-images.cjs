/** Web images from the downloaded originals (credits in content.ts).  node lessons/eye/prepare-images.cjs raw/eye
 *  Crops only: the cataract picture is split into its two photos. The dissected cow eye is not used (see NOTES.md). */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['iris', 'iris-and-pupil.jpg', [800, 0, 2400, 2150], 1100],
  ['cornea-side', 'cornea-bulge-from-the-side.png', null, 914],
  ['retina', 'retina-section.jpg', null, 1600],
  ['nerve', 'optic-nerve-leaving-the-eye.jpg', null, 1600],
  ['cornea', 'cornea-clear-front-section.jpg', null, 1600],
  ['fundus', 'retina-seen-through-the-pupil.jpg', null, 900],
  ['cataract', 'cataract-compared-with-after-surgery.png', [18, 2, 536, 442], 536],
  ['cataract-after', 'cataract-compared-with-after-surgery.png', [588, 2, 590, 442], 590],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    let image = sharp(path.join(raw, file)).rotate();
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
