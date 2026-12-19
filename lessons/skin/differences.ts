/**
 * "Differentiate between" questions for the Skin lesson; see docs/pyq/skin.md.
 * The NCERT books have no chapter on human skin, so most points follow the lesson and are marked beyond the book.
 */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/skin.mjs): one section of skin with a different part picked out. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const SOURCE = 'The Skin lesson (docs/SYLLABUS.md section 20); NCERT Class 9 Ch 3 Table 3.2; Class 7 Ch 6 (acne)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'epidermis-dermis',
    ask: 'Differentiate between the epidermis and the dermis of the skin.',
    heads: ['Epidermis', 'Dermis'],
    idea: ['The thin outer layer that protects', 'The thicker inner layer with glands and vessels'],
    sides: [draw('Section of skin: the epidermis', 'epidermis'), draw('Section of skin: the dermis', 'dermis')],
    points: [
      { what: 'Position', a: 'Outer layer', b: 'Inner layer, under the epidermis', beyond: true },
      { what: 'Thickness', a: 'Thin', b: 'Thicker', beyond: true },
      { what: 'Made of', a: 'Many layers of cells; flat cells on top', b: 'Fibres, blood vessels and nerves', beyond: true },
      { what: 'Job', a: 'Protects from injury, germs, water loss', b: 'Supports the skin; feeds it with blood', beyond: true },
    ],
    remember: 'EPI means "on top": the epidermis is the cover. The dermis below holds the glands, roots and vessels.',
    source: `${SOURCE}: protective epithelium "many layers of cells; the outer cells are flat and tightly packed"`,
  },
  {
    id: 'sweat-oil',
    ask: 'Differentiate between a sweat gland and an oil gland.',
    heads: ['Sweat gland', 'Oil gland'],
    idea: ['A coiled tube that makes sweat', 'A small bunch of cells that makes oil'],
    sides: [draw('Sweat gland and its pore', 'sweat'), draw('Oil gland at a hair root', 'oil')],
    points: [
      { what: 'Makes', a: 'Sweat', b: 'Oil' },
      { what: 'Shape', a: 'A long coiled tube', b: 'A bunch of cells, like a small sac', beyond: true },
      { what: 'Opens', a: 'Through a pore on the skin surface', b: 'Into the hair root', beyond: true },
      { what: 'Job', a: 'Cools the body as sweat dries', b: 'Keeps the skin and hair oily', beyond: true },
      { what: 'Problem', a: 'None usually', b: 'Oil can clog pores: pimples (acne)' },
    ],
    remember: 'Sweat gland: a coiled pipe to a pore, for cooling. Oil gland: a little sac by the hair; too much oil gives pimples.',
    source: `${SOURCE}`,
  },
  {
    id: 'hot-cold',
    ask: 'How does the skin differ on a hot day and on a cold day?',
    heads: ['Hot day', 'Cold day'],
    idea: ['Skin helps the body lose heat', 'Skin helps the body keep heat'],
    sides: [draw('Skin on a hot day', 'hot'), draw('Skin on a cold day', 'cold')],
    points: [
      { what: 'Sweat', a: 'A lot; as it dries it cools', b: 'Little or none', beyond: true },
      { what: 'Blood vessels', a: 'Wider: more heat lost', b: 'Narrower: heat kept in', beyond: true },
      { what: 'Hair', a: 'Lies flat', b: 'Stands up: goosebumps', beyond: true },
    ],
    remember: 'Hot: open up and sweat (lose heat). Cold: close up and bristle (keep heat).',
    source: 'The Skin lesson, Hot and cold page (lessons/skin/heat.ts); not in the NCERT books',
  },
];
