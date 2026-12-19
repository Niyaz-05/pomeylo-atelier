/** "Differentiate between" questions. Points and key words follow the NCERT book (The Human Eye and the Colourful World); see docs/pyq/eye.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/eye.mjs), made after NCERT Figs. 10.1, 10.2 and 10.3. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Ch. 10 The Human Eye and the Colourful World (10.1, 10.2)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'myopia-hypermetropia',
    ask: 'Differentiate between myopia and hypermetropia, with ray diagrams.',
    heads: ['Near-sighted', 'Far-sighted'],
    idea: ['Myopia: far things look blurred', 'Hypermetropia: near things look blurred'],
    sides: [draw('Myopia: defect (top) and correction (below)', 'myopia'), draw('Hypermetropia: defect (top) and correction (below)', 'hypermetropia')],
    points: [
      { what: 'Cannot see clearly', a: 'Distant objects', b: 'Nearby objects' },
      { what: 'Image formed', a: 'In front of the retina', b: 'Behind the retina' },
      { what: 'Point affected', a: 'Far point nearer than infinity', b: 'Near point farther than 25 cm' },
      { what: 'Causes', a: 'Lens too curved, or eyeball too long', b: 'Focal length too long, or eyeball too small' },
      { what: 'Corrected by', a: 'Concave lens (diverging)', b: 'Convex lens (converging)' },
    ],
    remember: 'MyopIa: Image In front, fix with a concave lens ("cave" goes in). Hypermetropia: image behind, fix with a convex lens.',
    source: BOOK,
  },
  {
    id: 'near-far-point',
    ask: 'Differentiate between the near point and the far point of the eye.',
    heads: ['Near point', 'Far point'],
    idea: ['The closest point we see clearly', 'The farthest point we see clearly'],
    sides: [draw('Looking at the near point: lens thick', 'near'), draw('Looking at the far point: lens thin', 'far')],
    points: [
      { what: 'Meaning', a: 'Least distance of distinct vision', b: 'Farthest point seen clearly' },
      { what: 'Normal eye', a: 'About 25 cm', b: 'Infinity' },
      { what: 'Eye lens', a: 'Thick: focal length shortest', b: 'Thin: focal length longest' },
      { what: 'Ciliary muscles', a: 'Contracted', b: 'Relaxed' },
      { what: 'Defect that shifts it', a: 'Hypermetropia (moves farther)', b: 'Myopia (comes nearer)' },
    ],
    remember: 'A normal eye sees clearly from 25 cm to infinity. Near = 25 cm, lens fat; far = infinity, lens thin.',
    source: 'NCERT Class 10 Science, Ch. 10 (10.1.1 Power of Accommodation, 10.2)',
  },
  {
    id: 'cornea-lens',
    ask: 'Differentiate between the cornea and the eye lens.',
    heads: ['Cornea', 'Eye lens'],
    idea: ['Clear front bulge where light enters', 'Clear lens behind the pupil that fine-tunes'],
    sides: [draw('The cornea in the eye', 'cornea'), draw('The eye lens and ciliary muscles', 'lens')],
    points: [
      { what: 'Position', a: 'Front surface of the eyeball', b: 'Behind the iris and pupil' },
      { what: 'Bending of light', a: 'Most of the refraction happens here', b: 'Only finer adjustment of focus' },
      { what: 'Shape', a: 'Fixed', b: 'Changed by the ciliary muscles' },
      { what: 'Made of', a: 'A thin transparent membrane', b: 'Fibrous, jelly-like material' },
    ],
    remember: 'The cornea does the big bending; the lens does the fine focusing, like a camera’s focus ring.',
    source: BOOK,
  },
  {
    id: 'iris-pupil',
    ask: 'Differentiate between the iris and the pupil.',
    heads: ['Iris', 'Pupil'],
    idea: ['A dark muscular ring', 'The opening in the middle of the iris'],
    sides: [draw('Eye from the front: the iris', 'iris'), draw('The pupil in bright and in dim light', 'pupil')],
    points: [
      { what: 'What it is', a: 'Dark muscular diaphragm', b: 'A hole (opening), looks black' },
      { what: 'Job', a: 'Controls the size of the pupil', b: 'Controls how much light enters' },
      { what: 'In bright light', a: 'Makes the pupil small', b: 'Becomes small', beyond: true },
    ],
    remember: 'The iris is the curtain; the pupil is the window. The curtain closes the window in bright light.',
    source: BOOK,
  },
];
