/** Web images from the downloaded originals (credits in content.ts).  node lessons/kidney/prepare-images.cjs raw/kidney
 *  Crops: whole (the kidney without most of the white surround), ultrasound (the scanned fan only; the machine's
 *  settings at the sides are cut off). Nothing is retouched: the arrow and numbers on the filter-unit photo stay. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['whole', 'whole-kidney-outside-view-shape.jpg', [150, 330, 2150, 2950], 1100],
  ['cut', 'kidney-cut-open.jpg', null, 1600],
  ['filter-unit', 'filter-unit-capillary-bunch-in-its-cup-glomerulus-bowman-s-c.jpg', null, 958],
  ['tubules', 'kidney-tubules.jpg', null, 1600],
  ['cast', 'blood-vessels-of-a-kidney-cast.jpg', null, 1600],
  ['ultrasound', 'kidney-seen-inside-the-body-ultrasound.jpg', [235, 95, 980, 725], 980],
  ['dialysis', 'dialysis-machine.jpg', null, 900],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    let image = sharp(path.join(raw, file)).rotate();
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    // The whole kidney is set in a white square, so that it fits the round close-up.
    const square = name === 'whole' ? { height: width, fit: 'contain', background: '#ffffff' } : {};
    const out = await image.resize({ width, ...square }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
