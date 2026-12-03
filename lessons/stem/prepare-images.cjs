/** Web images from the downloaded originals (credits in content.ts).
 *  node lessons/stem/prepare-images.cjs raw/stem raw/plant-tissues
 *  Two photographs are shared with the Plant tissues lesson, so they come from its raw folder.
 *  Pictures are resized to at most 1600 wide; the potato is also cropped to cut away blank background. */
const path = require('path');
const sharp = require('sharp');
const [raw, shared] = process.argv.slice(2);
const OUT = path.join(__dirname, 'public', 'img');
const FILES = {
  section: [path.join(raw, 'young-dicot-stem-whole-cross-section-ring-of-bundles.jpg'), 1600],
  bundle: [path.join(shared, 'where-xylem-and-phloem-sit-stem-bundle.jpg'), 1600],
  xylem: [path.join(raw, 'xylem-vessels-along-the-stem.jpg'), 1600],
  celery: [path.join(raw, 'dye-shows-the-water-path-celery.png'), 1600],
  sieve: [path.join(shared, 'phloem-sieve-tubes.jpg'), 1600],
  tendril: [path.join(raw, 'tendril-coiled.jpg'), 1030],
  potato: [path.join(raw, 'potato-with-sprouting-buds.jpg'), 1600, { left: 230, top: 160, width: 1100, height: 760 }],
};
(async () => {
  for (const [name, [file, width, cut]] of Object.entries(FILES)) {
    let whole = await sharp(file).rotate().resize(width).toBuffer();
    if (cut) whole = await sharp(whole).extract(cut).toBuffer();
    const info = await sharp(whole).webp({ quality: 84 }).toFile(path.join(OUT, name + '.webp'));
    console.log(name, info.width, info.height);
  }
})();
