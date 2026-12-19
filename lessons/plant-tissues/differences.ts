/** "Differentiate between" questions. Points and key words follow the NCERT book; see docs/pyq/plant-tissues.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/plant-tissues.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C9 = 'NCERT Class 9 Exploration, ch 3 Tissues in Action (3.2 Tissues for growth in plants, Fig. 3.3, 3.4, 3.8, 3.9)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'xylem-phloem',
    ask: 'Differentiate between xylem and phloem.',
    heads: ['Xylem', 'Phloem'],
    idea: ['Carries water and minerals; mostly dead cells', 'Carries food; mostly living cells'],
    sides: [draw('Xylem, drawn lengthwise', 'xylem'), draw('Phloem, drawn lengthwise', 'phloem')],
    points: [
      { what: 'Carries', a: 'Water and minerals from the roots', b: 'Food from the leaves to other parts' },
      { what: 'Made of', a: 'Tracheids, vessels, xylem parenchyma, fibres', b: 'Sieve tubes, companion cells, parenchyma, fibres' },
      { what: 'Living or dead', a: 'Mostly dead; only xylem parenchyma lives', b: 'Mostly living cells' },
      { what: 'Tubes', a: 'Tracheids and vessels: thick-walled', b: 'Sieve tubes joined by perforated walls' },
      { what: 'Extra job', a: 'Gives strength to the plant', b: 'Phloem parenchyma stores food' },
    ],
    remember: 'Xylem = water up, cells mostly dead. Phloem = food, cells alive (companion cells look after sieve tubes).',
    source: C9,
  },
  {
    id: 'meristematic-permanent',
    ask: 'Differentiate between meristematic tissue and permanent tissue.',
    heads: ['Meristematic', 'Permanent'],
    idea: ['Cells keep on dividing', 'Cells have stopped dividing and specialised'],
    sides: [draw('Meristematic tissue', 'meristematic'), draw('Permanent tissue (parenchyma)', 'permanent')],
    points: [
      { what: 'Division', a: 'Keep dividing', b: 'Have stopped dividing' },
      { what: 'Cells', a: 'Small, thin walls, big nucleus', b: 'Specialised for one job' },
      { what: 'Cytoplasm and vacuole', a: 'Dense cytoplasm; no vacuoles', b: 'Large vacuoles', beyond: true },
      { what: 'Spaces between cells', a: 'Tightly packed, little or no space', b: 'Often present (parenchyma)' },
      { what: 'Where', a: 'Root and shoot tips, stem ring, nodes', b: 'The rest of the plant body' },
    ],
    remember: 'Meristem = Making new cells. Permanent = settled into one job by differentiation.',
    source: C9,
  },
  {
    id: 'parenchyma-sclerenchyma',
    ask: 'Differentiate between parenchyma and sclerenchyma.',
    heads: ['Parenchyma', 'Sclerenchyma'],
    idea: ['Living, thin-walled cells that store food', 'Mostly dead, thick-walled cells that give strength'],
    sides: [draw('Parenchyma, cut across', 'parenchyma'), draw('Sclerenchyma, cut across', 'sclerenchyma')],
    points: [
      { what: 'Cells', a: 'Living', b: 'Mostly dead' },
      { what: 'Wall', a: 'Thin', b: 'Thick, with lignin' },
      { what: 'Packing', a: 'Loose, with spaces between cells', b: 'Tight, no spaces', beyond: true },
      { what: 'Job', a: 'Stores food; makes food in green parts', b: 'Makes parts hard and strong' },
      { what: 'Found in', a: 'Soft parts; air spaces in water plants', b: 'Leaf veins, seed coats, coconut husk' },
    ],
    remember: 'Sclerenchyma: "sclero" means hard, like the hard coconut husk and walnut shell.',
    source: C9,
  },
  {
    id: 'collenchyma-sclerenchyma',
    ask: 'Differentiate between collenchyma and sclerenchyma.',
    heads: ['Collenchyma', 'Sclerenchyma'],
    idea: ['Living cells thick at the corners: bends', 'Mostly dead cells thick all round: hard'],
    sides: [draw('Collenchyma, cut across', 'collenchyma'), draw('Sclerenchyma, cut across', 'sclerenchyma')],
    points: [
      { what: 'Cells', a: 'Living', b: 'Mostly dead' },
      { what: 'Wall thickening', a: 'Uneven, at the corners', b: 'Thick all round' },
      { what: 'Substance in wall', a: 'Pectin (flexible, like rubber)', b: 'Lignin (hard, woody)' },
      { what: 'Gives', a: 'Support with flexibility', b: 'Hardness and strength' },
      { what: 'Example', a: 'Stems and tendrils that bend', b: 'Coconut husk, walnut shell' },
    ],
    remember: 'Collenchyma Corners and Curves (bends). Sclerenchyma is Stiff and Strong.',
    source: C9,
  },
  {
    id: 'apical-lateral',
    ask: 'Differentiate between apical meristem and lateral meristem.',
    heads: ['Apical', 'Lateral'],
    idea: ['At the tips: plant grows in length', 'A ring in the stem: plant grows in girth'],
    sides: [draw('Apical meristems at the tips of a sapling', 'apical'), draw('Lateral meristem in a tree trunk, cut across', 'lateral')],
    points: [
      { what: 'Where', a: 'Tips of roots and shoots', b: 'A ring around the stem' },
      { what: 'Growth', a: 'In length', b: 'In girth (thickness)' },
      { what: 'Evidence', a: 'Cut onion root tips stop growing', b: 'Annual rings in a tree trunk' },
      { what: 'Seen in', a: 'Every growing root and shoot tip', b: 'Stems of dicot plants, such as trees' },
    ],
    remember: 'Apical = apex (tip): taller. Lateral = side: fatter.',
    source: C9,
  },
];
