/** "Differentiate between" questions. Points and key words follow the NCERT books; see docs/pyq/leaf.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/leaf.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C6 = 'NCERT Class 6 Curiosity, ch 2 Diversity in the Living World (venation, roots, cotyledons)';
const C7 = 'NCERT Class 7 Curiosity, ch 10 Life Processes in Plants';
const C10 = 'NCERT Class 10 Science, ch 5 Life Processes (Fig. 5.1 leaf section, Fig. 5.3 stomata)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'dicot-monocot',
    ask: 'Differentiate between a dicot leaf and a monocot leaf.',
    heads: ['Dicot leaf', 'Monocot leaf'],
    idea: ['Broad leaf with a net of veins', 'Long, narrow leaf with parallel veins'],
    sides: [draw('Dicot leaf: hibiscus type', 'dicot'), draw('Monocot leaf: grass type', 'monocot')],
    points: [
      { what: 'Venation', a: 'Reticulate: veins form a net', b: 'Parallel: veins run side by side' },
      { what: 'Examples', a: 'Hibiscus, sadabahar, chickpea', b: 'Grass, banana, wheat, lemongrass' },
      { what: 'Root of the plant', a: 'Usually a taproot', b: 'Usually fibrous roots' },
      { what: 'Seed of the plant', a: 'Two cotyledons', b: 'One cotyledon' },
      { what: 'Stomata', a: 'Mostly on the lower surface', b: 'On both surfaces', beyond: true },
    ],
    remember: 'Dicot = net (like a fishing net), taproot, two seed leaves. Monocot = parallel lines, fibrous roots, one.',
    source: `${C6}; ${C7}`,
  },
  {
    id: 'stoma-open-closed',
    ask: 'Differentiate between an open stoma and a closed stoma.',
    heads: ['Open stoma', 'Closed stoma'],
    idea: ['Guard cells swell with water: the pore opens', 'Guard cells shrink: the pore closes'],
    sides: [draw('Open stomatal pore', 'stoma-open'), draw('Closed stomatal pore', 'stoma-closed')],
    points: [
      { what: 'Guard cells', a: 'Swell as water flows into them', b: 'Shrink as they lose water' },
      { what: 'Pore', a: 'Open', b: 'Closed' },
      { what: 'Gases', a: 'Carbon dioxide in, oxygen out', b: 'Little gas exchange' },
      { what: 'Water vapour', a: 'Lost from the leaf (transpiration)', b: 'Water is saved' },
      { what: 'When', a: 'Plant needs carbon dioxide for photosynthesis', b: 'Plant does not need carbon dioxide' },
    ],
    remember: 'Water in, pore open; water out, pore shut. The guard cells guard the door.',
    source: C10,
  },
  {
    id: 'upper-lower-epidermis',
    ask: 'Differentiate between the upper and lower epidermis of a leaf.',
    heads: ['Upper', 'Lower'],
    idea: ['Top skin of the leaf, facing the sun', 'Bottom skin of the leaf, with the stomata'],
    sides: [draw('Leaf cut across: upper epidermis', 'upper'), draw('Leaf cut across: lower epidermis', 'lower')],
    points: [
      { what: 'Position', a: 'Upper surface, facing the light', b: 'Lower surface, facing the ground' },
      { what: 'Stomata', a: 'Few or none', b: 'Many (seen in a lower-surface peel)', beyond: true },
      { what: 'Waxy cuticle', a: 'Present, thicker', b: 'Thinner', beyond: true },
      { what: 'Main job', a: 'Protects the leaf and cuts water loss', b: 'Protects; lets gases in and out' },
    ],
    remember: 'Peel the LOWER skin to see stomata: the pores hide underneath, away from the hot sun.',
    source: `${C10}; ${C7} (Fig. 10.6); NCERT Class 9 Exploration, ch 3 Tissues in Action (epidermis, cuticle)`,
  },
  {
    id: 'photosynthesis-respiration',
    ask: 'Differentiate between photosynthesis and respiration.',
    heads: ['Photosynthesis', 'Respiration'],
    idea: ['Makes food (glucose) using sunlight', 'Breaks down food to release energy'],
    sides: [draw('Photosynthesis in a leaf', 'photosynthesis'), draw('Respiration in a leaf', 'respiration')],
    points: [
      { what: 'Raw materials', a: 'Carbon dioxide and water', b: 'Glucose and oxygen' },
      { what: 'Products', a: 'Glucose and oxygen', b: 'Carbon dioxide, water and energy' },
      { what: 'Needs', a: 'Sunlight and chlorophyll', b: 'No light; goes on day and night' },
      { what: 'Where', a: 'Green parts, mainly leaves', b: 'All parts, green or non-green' },
      { what: 'Food', a: 'Food is made and stored', b: 'Food is used up' },
    ],
    remember: 'They are mirror images: what photosynthesis makes (glucose + oxygen), respiration uses.',
    source: C7,
  },
];
