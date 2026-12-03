/** Web images from the downloaded originals (credits in content.ts).
 *    node lessons/skeleton/prepare-images.cjs raw/skeleton raw/animal-tissues
 *  The skeleton folder's own "cartilage" file shows another tissue, so the cartilage slice comes from the
 *  animal-tissues folder. The skull photo keeps its round museum letter tag, which touches the skull. */
const path = require('path');
const sharp = require('sharp');
const [raw, tissues] = process.argv.slice(2);
if (!tissues) throw new Error('give the folders raw/skeleton and raw/animal-tissues');
const JOBS = [
  // name, folder, file, crop [left, top, width, height] or null, output width
  ['bone', raw, 'compact-bone-section.jpg', null, 1600],
  ['cartilage', tissues, 'cartilage.jpg', null, 1600],
  ['skull', raw, 'skull-fixed-joints-protects-the-brain.jpg', [100, 500, 2380, 2900], 900],
  ['hand', raw, 'many-small-bones-and-joints-hand-x-ray.jpg', null, 1000],
  ['knee', raw, 'hinge-joint-x-ray-knee.jpg', null, 900],
  ['shoulder', raw, 'ball-and-socket-joint-x-ray-shoulder.jpg', null, 900],
];
(async () => {
  for (const [name, folder, file, crop, width] of JOBS) {
    let image = sharp(path.join(folder, file)).rotate();
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const out = await image.resize({ width }).webp({ quality: 82 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
