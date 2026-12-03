/** Web images from the downloaded originals (credits in content.ts).  node lessons/neuron/prepare-images.cjs
 *  The close motor neuron photo is shared with the Brain lesson and sits in raw/brain. */
const path = require('path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..');
const LIST = {
  motor: 'raw/brain/nerve-cell-motor-neuron.jpg',
  cells: 'raw/neuron/several-neurons-low-power.jpg',
  branched: 'raw/neuron/branched-neuron-dendrites.jpg',
  along: 'raw/neuron/nerve-long-section-bundle-of-long-fibres.jpg',
  across: 'raw/neuron/nerve-cross-section.jpg',
  open: 'raw/neuron/touch-me-not-leaves-open.jpg',
  touched: 'raw/neuron/touch-me-not-leaves-folded.jpg',
};
(async () => {
  for (const [name, from] of Object.entries(LIST)) {
    const out = await sharp(path.join(root, from)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(__dirname, 'public/img', name + '.webp'));
    console.log(name, out.width, out.height, out.size);
  }
})();
