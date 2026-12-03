/** Web images from the downloaded originals (credits in content.ts).  node lessons/lungs/prepare-images.cjs raw/lungs */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const out = path.join(__dirname, 'public', 'img');
const save = (file, name, width, quality = 84) => sharp(path.join(raw, file)).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(path.join(out, name + '.webp'));
(async () => {
  await save('alveoli-air-sacs.jpg', 'alveoli', 2146);
  await save('windpipe-cross-section-with-cartilage-ring.png', 'ring', 1680, 86);
  await save('lining-of-the-windpipe-cilia-and-mucus-trap-dust.jpg', 'lining', 2176);
  await save('smoking-and-the-lung-microscope.jpg', 'smoker', 869, 88);
  await save('chest-x-ray-lungs-ribs-diaphragm.jpg', 'xray', 1929);
  // The microscope's own caption strip under the picture is cut off; its 2 µm bar is drawn again by the page.
  await sharp(path.join(raw, 'cilia-surface-electron-micrograph.jpg')).extract({ left: 0, top: 0, width: 1024, height: 975 }).webp({ quality: 88 }).toFile(path.join(out, 'cilia.webp'));
})();
