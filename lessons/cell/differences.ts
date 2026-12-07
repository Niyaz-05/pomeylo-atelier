/** "Differentiate between" questions. Points and key words follow the NCERT book (Cell: The Building Block of Life); see docs/PYQ.md. */
import type { Difference, Side } from '../../src/engine/types';

const photo = (name: string, image: string, size: [number, number]): Side => ({ name, image, size });
const BOOK = 'NCERT Class 9 Science Exploration, Cell: The Building Block of Life';

export const DIFFERENCES: Difference[] = [
  {
    id: 'plant-animal',
    ask: 'Differentiate between a plant cell and an animal cell.',
    heads: ['Plant cell', 'Animal cell'],
    idea: ['Has a firm cell wall around the membrane', 'Has no cell wall, only a cell membrane'],
    sides: [photo('Onion peel cells', '/img/onion.webp', [960, 671]), photo('Human cheek cells', '/img/cheek.webp', [960, 993])],
    points: [
      { what: 'Cell wall', a: 'Present, made mainly of cellulose', b: 'Absent' },
      { what: 'Shape', a: 'Fixed and firm', b: 'Can change shape easily' },
      { what: 'Plastids (chloroplasts)', a: 'Present', b: 'Absent' },
      { what: 'In salt solution', a: 'Contents shrink; wall keeps the shape', b: 'The whole cell shrinks' },
    ],
    remember: 'Plants stand still and stiff: a wall for support and chloroplasts to make food.',
    source: BOOK,
  },
  {
    id: 'prokaryotic-eukaryotic',
    ask: 'Differentiate between prokaryotic and eukaryotic cells.',
    heads: ['Prokaryotic', 'Eukaryotic'],
    idea: ['No well-defined nucleus (bacteria)', 'Well-defined nucleus (plant and animal cells)'],
    sides: [photo('Bacteria (E. coli)', '/img/ecoli.webp', [1920, 1305]), photo('Human cheek cells', '/img/cheek.webp', [960, 993])],
    points: [
      { what: 'Nucleus', a: 'Nucleoid, with no membrane around it', b: 'Membrane-bound nucleus' },
      { what: 'Membrane-bound organelles', a: 'Absent', b: 'Present' },
      { what: 'Typical size', a: '1 to 10 µm', b: '10 to 100 µm' },
      { what: 'Cells in a living thing', a: 'Usually one (unicellular)', b: 'One or many' },
    ],
    remember: 'Pro means primitive, eu means true: only eukaryotic cells have a true nucleus.',
    source: BOOK,
  },
  {
    id: 'diffusion-osmosis',
    ask: 'Differentiate between diffusion and osmosis.',
    heads: ['Diffusion', 'Osmosis'],
    idea: ['Particles spread from more to less', 'Water crosses a selectively permeable membrane'],
    points: [
      { what: 'What moves', a: 'Particles of a substance', b: 'Water' },
      { what: 'Membrane', a: 'Not needed', b: 'Selectively permeable membrane needed' },
      { what: 'Direction', a: 'Higher to lower concentration', b: 'Dilute solution to concentrated solution' },
      { what: 'Example', a: 'Fragrance spreading in air', b: 'Water entering root cells from soil' },
    ],
    remember: 'Osmosis is a special diffusion: only water, and only through a selectively permeable membrane.',
    source: BOOK,
  },
  {
    id: 'hypotonic-hypertonic',
    ask: 'Differentiate between a hypotonic and a hypertonic solution.',
    heads: ['Hypotonic', 'Hypertonic'],
    idea: ['Less solute outside than inside the cell', 'More solute outside than inside the cell'],
    sides: [photo('Onion cells in water', '/img/onion.webp', [960, 671]), photo('Onion cells in salt water', '/img/plasmolysis.webp', [1920, 1080])],
    points: [
      { what: 'Solute outside the cell', a: 'Less than inside', b: 'More than inside' },
      { what: 'Water moves', a: 'Into the cell', b: 'Out of the cell' },
      { what: 'Animal cell', a: 'Swells', b: 'Shrinks' },
      { what: 'Plant cell', a: 'Stays firm, held by the wall', b: 'Membrane pulls away from the wall' },
    ],
    remember: 'Hyper = more salt outside, so water goes out and the cell shrinks. Hypo is the opposite.',
    source: BOOK,
  },
  {
    id: 'mitochondria-plastids',
    ask: 'Differentiate between mitochondria and chloroplasts.',
    heads: ['Mitochondria', 'Chloroplasts'],
    idea: ['The powerhouses: they release energy', 'The food makers: they catch light'],
    sides: [photo('A mitochondrion', '/img/mito.webp', [640, 480]), photo('Chloroplasts', '/img/chloroplast.webp', [680, 516])],
    points: [
      { what: 'Found in', a: 'Plant and animal cells', b: 'Plant cells' },
      { what: 'Job', a: 'Cellular respiration; release energy (ATP)', b: 'Photosynthesis; make sugar' },
      { what: 'Inside', a: 'Inner membrane folded into cristae', b: 'Stroma and discs holding chlorophyll' },
      { what: 'Alike', a: 'Two membranes, own DNA and ribosomes', b: 'Two membranes, own DNA and ribosomes' },
    ],
    remember: 'Chloroplasts store energy in food; mitochondria take it out again.',
    source: BOOK,
  },
];
