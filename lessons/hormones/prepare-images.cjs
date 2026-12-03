/** Web images from the downloaded originals (credits in content.ts).
 *  node lessons/hormones/prepare-images.cjs raw/hormones
 *  Resized to at most 1600 wide. The adrenal photo is cut at the top to leave out a black pointer. */
const path = require('path');
const sharp = require('sharp');
const [raw] = process.argv.slice(2);
const OUT = path.join(__dirname, 'public', 'img');
const FILES = {
  islet: ['pancreas-islets-that-make-insulin.jpg', 1600],
  thyroid: ['thyroid-follicles.jpg', 1600],
  adrenal: ['adrenal-gland-tissue.jpg', 1600, { left: 0, top: 360, width: 2816, height: 1752 }],
  pituitary: ['pituitary-gland-growth-hormone.jpg', 1600],
  salt: ['iodised-salt.jpg', 800],
  meter: ['blood-sugar-meter.jpg', 1600],
  pen: ['insulin-pen.jpg', 1600],
};
(async () => {
  for (const [name, [file, width, cut]] of Object.entries(FILES)) {
    let whole = await sharp(path.join(raw, file)).rotate().toBuffer();
    if (cut) whole = await sharp(whole).extract(cut).toBuffer();
    const info = await sharp(whole).resize(width).webp({ quality: 84 }).toFile(path.join(OUT, name + '.webp'));
    console.log(name, info.width, info.height);
  }
})();
