/** Web images from the downloaded originals (credits in content.ts).
 *  node lessons/root/prepare-images.cjs raw/root raw/microbes raw/cell-division
 *  Every picture is turned the right way up (camera orientation), cut as listed and resized.
 *  The cut is left, top, width, height as shares of the upright original. */
const path = require('path');
const sharp = require('sharp');
const [raw, microbes, division] = process.argv.slice(2);
const OUT = path.join(__dirname, 'public', 'img');
/** name: [original, cut, width of the web image] */
const FILES = {
  hairs: [path.join(raw, 'root-hairs.jpg'), null, 1600],
  section: [path.join(raw, 'root-cross-section.jpg'), null, 1600],
  centre: [path.join(raw, 'xylem-and-phloem-at-the-root-centre.jpg'), null, 1600],
  tip: [path.join(division, 'root-tip-dividing-zone-low-power-also-plant-tissues-and-root.jpg'), null, 1600],
  caps: [path.join(raw, 'root-tips-whole-specimen.jpg'), [0, 0.1, 1, 0.84], 1200],
  /* The camera's date stamp at the bottom is cut away. */
  fibrous: [path.join(raw, 'whole-root-system.jpg'), [0, 0, 1, 0.9], 1200],
  nodules: [path.join(microbes, 'root-nodules-rhizobium-also-for-the-root-lesson.jpg'), [0, 0, 1, 0.74], 1200],
  potato: [path.join(raw, 'new-plants-from-roots-sweet-potato.jpg'), [0, 0.17, 1, 0.62], 1200],
};
(async () => {
  for (const [name, [file, cut, width]] of Object.entries(FILES)) {
    const upright = await sharp(file).rotate().toBuffer();
    const m = await sharp(upright).metadata();
    let picture = sharp(upright);
    if (cut) picture = picture.extract({ left: Math.round(cut[0] * m.width), top: Math.round(cut[1] * m.height), width: Math.round(cut[2] * m.width), height: Math.round(cut[3] * m.height) });
    const info = await picture.resize(width).webp({ quality: 82 }).toFile(path.join(OUT, name + '.webp'));
    console.log(name, info.width, info.height, Math.round(info.size / 1024) + ' kB');
  }
})();
