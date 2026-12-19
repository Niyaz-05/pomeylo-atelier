/** "Differentiate between" questions. Points and key words follow the NCERT books (Class 9 ch 2 and ch 11, Class 10 ch 7); see docs/pyq/cell-division.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/cell-division.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const CELL = 'NCERT Class 9 Science Exploration, Ch 2 Cell: The Building Block of Life';
const REPRO9 = 'NCERT Class 9 Science Exploration, Ch 11 Reproduction: How Life Continues';
const REPRO10 = 'NCERT Class 10 Science, Ch 7 How do Organisms Reproduce?';

export const DIFFERENCES: Difference[] = [
  {
    id: 'mitosis-meiosis',
    ask: 'Differentiate between mitosis and meiosis.',
    heads: ['Mitosis', 'Meiosis'],
    idea: ['One cell gives two cells exactly like it', 'One cell gives four cells with half the chromosomes'],
    sides: [draw('Mitosis: two daughter cells', 'mitosis'), draw('Meiosis: four daughter cells', 'meiosis')],
    points: [
      { what: 'Number of divisions', a: 'The cell divides once', b: 'The cell divides twice, one after the other' },
      { what: 'Daughter cells', a: 'Two', b: 'Four' },
      { what: 'Chromosome number', a: 'Same as the parent cell', b: 'Half of the parent cell' },
      { what: 'Where it happens', a: 'Body cells, e.g. skin, root tip', b: 'Only in reproductive organs' },
      { what: 'Purpose', a: 'Growth, repair, asexual reproduction', b: 'Makes gametes; creates variation' },
    ],
    remember: 'MiTosis makes Two twins. MEiosis makes Eggs and sperm: four cells, half the chromosomes.',
    source: `${CELL} (2.4.1, Fig. 2.18, 2.19); ${REPRO9} (11.1, 11.2.1)`,
  },
  {
    id: 'binary-multiple',
    ask: 'Differentiate between binary fission and multiple fission.',
    heads: ['Binary fission', 'Multiple fission'],
    idea: ['One parent splits into two daughter cells', 'One parent divides into many daughter cells at once'],
    sides: [draw('Binary fission in Amoeba', 'binary'), draw('Multiple fission in Plasmodium', 'multiple')],
    points: [
      { what: 'Daughter cells', a: 'Two equal halves', b: 'Many, at the same time' },
      { what: 'Nucleus', a: 'Divides once, then the cell splits', b: 'Divides many times, then splits', beyond: true },
      { what: 'Example', a: 'Amoeba, Leishmania, many bacteria', b: 'Plasmodium (the malarial parasite)' },
    ],
    remember: 'Bi means two: binary fission gives two. Multiple fission gives many, like Plasmodium in our blood.',
    asked: [{ year: 2015, paper: 'Delhi' }, { year: 2020, paper: 'Delhi' }, { year: 2022, paper: 'All India' }],
    source: `${REPRO10} (7.2.1, Fig. 7.1, 7.2; in-text question)`,
  },
  {
    id: 'chromatin-chromosome',
    ask: 'Differentiate between chromatin and chromosomes.',
    heads: ['Chromatin', 'Chromosomes'],
    idea: ['DNA as thin threads in a cell that is not dividing', 'The same DNA as rods when the cell is about to divide'],
    sides: [draw('Nucleus of a cell not dividing', 'chromatin'), draw('Nucleus of a cell about to divide', 'chromosome')],
    points: [
      { what: 'When seen', a: 'In a non-dividing cell', b: 'Only when the cell is about to divide' },
      { what: 'Looks like', a: 'An entangled mass of thin threads', b: 'Separate rod-shaped structures' },
      { what: 'Made of', a: 'DNA and proteins', b: 'DNA and proteins (the chromatin, organised)' },
    ],
    remember: 'Same DNA, two looks: loose threads (chromatin) at rest, packed into rods (chromosomes) for division.',
    source: `${CELL} (Nucleus, Fig. 2.12)`,
  },
  {
    id: 'diploid-haploid',
    ask: 'Differentiate between diploid and haploid cells.',
    heads: ['Diploid', 'Haploid'],
    idea: ['Chromosomes in pairs (full number)', 'One chromosome from each pair (half number)'],
    sides: [draw('Diploid: a body cell', 'diploid'), draw('Haploid: a gamete', 'haploid')],
    points: [
      { what: 'Chromosomes', a: 'In pairs: the full number', b: 'One of each pair: half the number' },
      { what: 'In humans', a: '46 (23 pairs)', b: '23' },
      { what: 'Found in', a: 'Body cells; the parent cell of meiosis', b: 'Gametes: sperm and eggs' },
      { what: 'Formed by', a: 'Mitosis, and fertilisation (zygote)', b: 'Meiosis' },
    ],
    remember: 'Di means two (pairs), haploid is half. Two haploid gametes join and the zygote is diploid again.',
    source: `${REPRO9} (11.2.1, 11.2.5); ${CELL} (Meiosis)`,
  },
];
