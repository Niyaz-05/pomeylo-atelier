/** Web images from the downloaded originals (credits in content.ts).  node lessons/digestion/prepare-images.cjs raw/digestion */
const path = require('path');
const sharp = require('sharp');
const raw = process.argv[2];
const out = path.join(__dirname, 'public', 'img');
/** name → original, the part kept [left, top, width, height] (or the whole picture), and the new width. */
const PICTURES = {
  villi: ['villi-of-the-small-intestine', null, 1920],
  'gut-cells': ['gut-lining-cells-close-up', null, 1920],
  'salivary-gland': ['salivary-gland', null, 1920],
  // The lower right of the liver slide has many round white holes that may not be normal; it is left out.
  liver: ['liver-tissue-makes-bile', [0, 0, 2500, 1800], 1600],
  // Cut to the mouth, so that the person is not the subject.
  teeth: ['human-teeth-mechanical-digestion', [1350, 900, 2700, 1500], 1600],
  amoeba: ['amoeba-taking-in-food', [300, 200, 3900, 2700], 1920],
  calf: ['cow-chewing-the-cud-rumination', [500, 100, 2800, 2000], 1400],
  gizzard: ['bird-gizzard', [100, 100, 3000, 2140], 1400],
};
(async () => {
  for (const [name, [from, crop, width]] of Object.entries(PICTURES)) {
    let picture = sharp(path.join(raw, from + '.jpg'));
    if (crop) picture = picture.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
    const info = await picture.resize({ width }).webp({ quality: 84 }).toFile(path.join(out, name + '.webp'));
    console.log(name, info.width, info.height, info.size);
  }
})();
