/** Web images from the downloaded originals (credits in content.ts).
 *  node lessons/plant-tissues/prepare-images.cjs raw/plant-tissues raw/cell-division
 *  Whole pictures are resized to 1600 wide. The "c-" pictures are square cuts for the Compare page,
 *  given in the pixels of the 1600-wide picture. */
const path = require('path');
const sharp = require('sharp');
const [raw, division] = process.argv.slice(2);
const OUT = path.join(__dirname, 'public', 'img');
const FILES = {
  meristem: path.join(division, 'root-tip-dividing-zone-low-power-also-plant-tissues-and-root.jpg'),
  parenchyma: path.join(raw, 'parenchyma.jpg'),
  collenchyma: path.join(raw, 'collenchyma.jpg'),
  sclerenchyma: path.join(raw, 'sclerenchyma.jpg'),
  epidermis: path.join(raw, 'epidermis-with-stomata.jpg'),
  xylem: path.join(raw, 'xylem-vessels-long-section.jpg'),
  phloem: path.join(raw, 'phloem-sieve-tubes.jpg'),
  bundle: path.join(raw, 'where-xylem-and-phloem-sit-stem-bundle.jpg'),
};
/** left, top, side */
const SQUARES = {
  meristem: [620, 200, 660], parenchyma: [380, 60, 660], collenchyma: [380, 170, 700],
  sclerenchyma: [420, 40, 760], xylem: [320, 40, 820], phloem: [300, 0, 820],
};
(async () => {
  for (const [name, file] of Object.entries(FILES)) {
    const whole = await sharp(file).resize(1600).toBuffer();
    await sharp(whole).webp({ quality: 84 }).toFile(path.join(OUT, name + '.webp'));
    const cut = SQUARES[name];
    if (cut) await sharp(whole).extract({ left: cut[0], top: cut[1], width: cut[2], height: cut[2] }).webp({ quality: 86 }).toFile(path.join(OUT, `c-${name}.webp`));
    const m = await sharp(whole).metadata();
    console.log(name, m.width, m.height);
  }
})();
