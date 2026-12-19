/** "Differentiate between" questions. Points and key words follow the NCERT book (Cell: The Building Block of Life); see docs/pyq/cell.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/cell.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 9 Science Exploration, Ch 2 Cell: The Building Block of Life';

export const DIFFERENCES: Difference[] = [
  {
    id: 'plant-animal',
    ask: 'Differentiate between a plant cell and an animal cell.',
    heads: ['Plant cell', 'Animal cell'],
    idea: ['Has a cell wall and one large vacuole', 'No cell wall; vacuoles small or absent'],
    sides: [draw('A plant cell', 'plant-cell'), draw('An animal cell', 'animal-cell')],
    points: [
      { what: 'Cell wall', a: 'Present, made mainly of cellulose', b: 'Absent; only a cell membrane' },
      { what: 'Shape', a: 'Fixed, box-like', b: 'Irregular; can change shape easily' },
      { what: 'Plastids (chloroplasts)', a: 'Present', b: 'Absent' },
      { what: 'Vacuole', a: 'One large central vacuole', b: 'Small ones, sometimes present' },
      { what: 'In sugar solution', a: 'Inner content shrinks; wall keeps shape', b: 'The whole cell shrinks' },
    ],
    remember: 'Plants stand still and stiff: a wall for support, a big vacuole of water, and chloroplasts to make food.',
    source: `${BOOK} (2.2.2, Fig. 2.10, vacuoles)`,
  },
  {
    id: 'prokaryotic-eukaryotic',
    ask: 'Differentiate between prokaryotic and eukaryotic cells.',
    heads: ['Prokaryotic', 'Eukaryotic'],
    idea: ['No well-defined nucleus (bacteria)', 'Well-defined nucleus (plant and animal cells)'],
    sides: [draw('A bacterium: prokaryotic', 'bacterium'), draw('An animal cell: eukaryotic', 'eukaryote')],
    points: [
      { what: 'Nucleus', a: 'Nucleoid: no membrane around it', b: 'Membrane-bound nucleus' },
      { what: 'Membrane-bound organelles', a: 'Absent', b: 'Present (mitochondria, Golgi body...)' },
      { what: 'Typical size', a: '1 to 10 µm', b: '10 to 100 µm' },
      { what: 'Cells in the organism', a: 'Usually unicellular', b: 'Unicellular or multicellular' },
      { what: 'Example', a: 'Bacteria', b: 'Plant cells, animal cells' },
    ],
    remember: 'Pro means primitive, eu means true, karyon means nucleus: only eukaryotic cells have a true nucleus.',
    source: `${BOOK} (Table 2.2)`,
  },
  {
    id: 'membrane-wall',
    ask: 'Differentiate between the cell membrane and the cell wall.',
    heads: ['Cell membrane', 'Cell wall'],
    idea: ['Thin boundary that lets only some things through', 'Rigid outer layer that lets water and minerals through'],
    sides: [draw('Cell membrane: salt is stopped', 'membrane'), draw('Cell wall: water and salt pass', 'wall')],
    points: [
      { what: 'Found in', a: 'All cells', b: 'Plants, fungi and bacteria; not animals' },
      { what: 'Position', a: 'Around the cytoplasm', b: 'Outside the cell membrane' },
      { what: 'Made of', a: 'Lipids (fats) and proteins', b: 'Mainly cellulose (in plants)' },
      { what: 'Permeability', a: 'Selectively permeable: lets only some pass', b: 'Permeable: water and dissolved minerals pass' },
      { what: 'Nature', a: 'Thin and flexible', b: 'Rigid; keeps the cell in shape' },
    ],
    remember: 'The membrane is a guard that checks who goes in. The wall is a strong fence with wide gaps.',
    source: `${BOOK} (2.2.1, 2.2.2, Fig. 2.7; exercise 1)`,
  },
  {
    id: 'diffusion-osmosis',
    ask: 'Differentiate between diffusion and osmosis.',
    heads: ['Diffusion', 'Osmosis'],
    idea: ['Particles spread from higher to lower concentration', 'Water crosses a selectively permeable membrane'],
    sides: [draw('Diffusion: dye spreading in water', 'diffusion'), draw('Osmosis: water crossing a membrane', 'osmosis')],
    points: [
      { what: 'What moves', a: 'Particles of any substance', b: 'Only water' },
      { what: 'Membrane', a: 'Not needed', b: 'Selectively permeable membrane needed' },
      { what: 'Direction', a: 'Higher to lower concentration', b: 'Dilute solution to concentrated solution' },
      { what: 'Example', a: 'Fragrance spreading in air', b: 'Water entering root cells from soil' },
    ],
    remember: 'Osmosis is a special diffusion: only water, and only through a selectively permeable membrane.',
    source: `${BOOK} (Activity 2.2)`,
  },
  {
    id: 'mitochondria-plastids',
    ask: 'Differentiate between mitochondria and chloroplasts.',
    heads: ['Mitochondria', 'Chloroplasts'],
    idea: ['The powerhouses: they release energy from food', 'The food makers: they catch sunlight'],
    sides: [draw('A mitochondrion', 'mitochondrion'), draw('A chloroplast', 'chloroplast')],
    points: [
      { what: 'Found in', a: 'Plant and animal cells', b: 'Plant cells (green parts)' },
      { what: 'Job', a: 'Cellular respiration; energy stored as ATP', b: 'Photosynthesis; make sugar' },
      { what: 'Inside', a: 'Inner membrane folded into cristae', b: 'Stroma with discs that hold chlorophyll' },
      { what: 'Alike', a: 'Two membranes, own DNA and ribosomes', b: 'Two membranes, own DNA and ribosomes' },
    ],
    remember: 'Chloroplasts put the Sun\'s energy into food; mitochondria take it out again as ATP.',
    source: `${BOOK} (mitochondria, plastids; exercise 6)`,
  },
];
