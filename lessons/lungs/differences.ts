/** "Differentiate between" questions. Points and key words follow the NCERT books (Class 7 Life Processes in Animals, Class 10 Life Processes); see docs/pyq/lungs.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/lungs.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK7 = 'NCERT Class 7 Science (Curiosity), ch 9 Life Processes in Animals (Respiration in humans)';
const BOOK10 = 'NCERT Class 10 Science, ch 5 Life Processes (Respiration)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'breathing-respiration',
    ask: 'Differentiate between breathing and respiration.',
    heads: ['Breathing', 'Respiration'],
    idea: ['Air moves into and out of the lungs', 'Food is broken down in cells to release energy'],
    sides: [draw('Breathing: air in and out of the lungs', 'breathing'), draw('Respiration: inside a cell', 'respiration')],
    points: [
      { what: 'Kind of process', a: 'A physical process', b: 'A chemical process' },
      { what: 'Where', a: 'Nose, windpipe and lungs', b: 'Inside the cells of the body' },
      { what: 'What happens', a: 'Oxygen is taken in, CO₂ is given out', b: 'Glucose + oxygen → CO₂ + water + energy' },
      { what: 'Energy', a: 'No energy is released', b: 'Energy is released (made into ATP)' },
    ],
    remember: 'Breathing brings the oxygen in; respiration uses it in the cell to burn food for energy.',
    source: `${BOOK7}; ${BOOK10}`,
  },
  {
    id: 'inhalation-exhalation',
    ask: 'Differentiate between inhalation and exhalation.',
    heads: ['Inhalation', 'Exhalation'],
    idea: ['Chest gets bigger, so air is drawn in', 'Chest gets smaller, so air is forced out'],
    sides: [draw('Breathing in', 'inhalation'), draw('Breathing out', 'exhalation')],
    points: [
      { what: 'Ribs', a: 'Move up and outwards', b: 'Move down and inwards' },
      { what: 'Diaphragm', a: 'Moves down and flattens', b: 'Moves up into a dome' },
      { what: 'Space in the chest', a: 'Increases', b: 'Decreases' },
      { what: 'Air', a: 'Drawn into the lungs', b: 'Forced out of the lungs' },
    ],
    remember: 'IN: ribs go up and out, diaphragm goes down. OUT: everything goes back.',
    source: BOOK7,
  },
  {
    id: 'aerobic-anaerobic',
    ask: 'What are the differences between aerobic and anaerobic respiration?',
    heads: ['Aerobic', 'Anaerobic'],
    idea: ['Uses oxygen; glucose broken down completely', 'No oxygen; glucose broken down only partly'],
    sides: [draw('Aerobic: with oxygen', 'aerobic'), draw('Anaerobic: without oxygen', 'anaerobic')],
    points: [
      { what: 'Oxygen', a: 'Needed (presence of air)', b: 'Not needed (absence of air)' },
      { what: 'Where', a: 'Cytoplasm, then mitochondria', b: 'Cytoplasm only' },
      { what: 'Products', a: 'Carbon dioxide and water', b: 'Ethanol + CO₂ (yeast); lactic acid (muscle)' },
      { what: 'Energy released', a: 'A lot more', b: 'Much less' },
      { what: 'Examples', a: 'Humans and most animals and plants', b: 'Yeast; our muscles short of oxygen' },
    ],
    remember: 'Aerobic = Air (oxygen). No air means only a little energy, plus alcohol in yeast or lactic acid in muscles.',
    source: `${BOOK10} (end-of-chapter exercise 8)`,
  },
  {
    id: 'inhaled-exhaled',
    ask: 'Differentiate between inhaled air and exhaled air.',
    heads: ['Inhaled air', 'Exhaled air'],
    idea: ['Air we breathe in', 'Air we breathe out: less oxygen, more CO₂'],
    sides: [draw('Inhaled air through lime water', 'inhaled'), draw('Exhaled air through lime water', 'exhaled')],
    points: [
      { what: 'Oxygen', a: 'Nearly 21%', b: 'Nearly 16–17%' },
      { what: 'Carbon dioxide', a: 'Nearly 0.04%', b: 'Nearly 4–5%' },
      { what: 'Lime water test', a: 'Lime water stays clear', b: 'Lime water turns milky' },
    ],
    remember: 'Not all the oxygen is used up: 21% goes in, about 16% comes out, with 100 times more CO₂.',
    source: BOOK7,
  },
];
