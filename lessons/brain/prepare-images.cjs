/** Web images from the downloaded originals (credits in content.ts).  node lessons/brain/prepare-images.cjs raw/brain
 *  mri: the first picture of the series (nearest the middle of the head), enlarged three times.
 *  forebrain, cerebellum-cut: two parts of the photo of the brain cut down the middle, enlarged twice.
 *  sheep: the empty edges round the pan are trimmed. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const SAG = 'brain-cut-down-the-middle-fore-mid-and-hind-brain.jpg';
const JOBS = [
  // name, original, crop [left, top, width, height] or null, output width
  ['sagittal', SAG, null, 1024],
  ['forebrain', SAG, [100, 20, 560, 430], 1120],
  ['cerebellum-cut', SAG, [600, 420, 390, 300], 780],
  // The quiz picture: cut so that the printed word naming the circled part is left out.
  ['quiz-cut', SAG, [330, 110, 620, 575], 620],
  ['mri', 'brain-inside-the-head-mri-bony-protection.png', [6, 4, 240, 256], 720],
  ['sheep', 'whole-real-brain-sheep.jpg', [120, 120, 2880, 2600], 1440],
  ['cerebellum', 'cerebellum-tissue.jpg', null, 1920],
  ['neuron', 'nerve-cell-motor-neuron.jpg', null, 1920],
];
(async () => {
  for (const [name, file, crop, width] of JOBS) {
    let image = sharp(await sharp(path.join(raw, file)).rotate().flatten().toBuffer());
    if (crop) image = image.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    // The scan is very dark; it is made a little lighter so that bone and cord can be seen.
    if (name === 'mri') image = image.linear(1.35, 2);
    const out = await image.resize({ width, kernel: 'lanczos3' }).webp({ quality: 85 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
