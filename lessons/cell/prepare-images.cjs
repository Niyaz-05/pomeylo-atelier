/** Web images from the downloaded originals (credits in content.ts).  node lessons/cell/prepare-images.cjs raw/cell
 *  elodea.webp and chloroplast.webp are the same pictures as in the Leaf lesson. */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
(async () => {
  for (const name of ['onion', 'cheek', 'nucleus', 'mito', 'golgi', 'ecoli', 'plasmolysis']) await sharp(path.join(raw, name + '.jpg')).webp({ quality: 86 }).toFile(path.join(__dirname, 'public', 'img', name + '.webp'));
})();
