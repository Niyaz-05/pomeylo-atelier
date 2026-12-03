/** Web images from the downloaded originals (credits in content.ts).  node lessons/blood/prepare-images.cjs */
const path = require('path');
const sharp = require('sharp');
const root = path.join(__dirname, '..', '..', 'raw');
const out = (name) => path.join(__dirname, 'public', 'img', name + '.webp');
const make = (from, name, crop, width) => {
  let s = sharp(path.join(root, from));
  if (crop) s = s.extract(crop);
  if (width) s = s.resize(width);
  return s.webp({ quality: 86 }).toFile(out(name));
};
(async () => {
  await make('heart/blood.jpg', 'smear');
  await make('heart/capillary.jpg', 'capillary');
  await make('blood/white-cell-and-platelets-high-power.jpg', 'white', { left: 1400, top: 600, width: 1200, height: 900 });
  await make('blood/cells-in-3d-red-cells-white-cells-platelets.jpg', 'sem', null, 900);
  await make('blood/clot-red-cells-caught-in-fibrin.png', 'clot');
  // Only the bag of plasma: the printed labels and the machine are left out.
  await make('blood/plasma.jpg', 'plasma', { left: 1130, top: 3250, width: 860, height: 700 });
})();
