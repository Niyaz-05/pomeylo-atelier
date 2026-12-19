/** "Differentiate between" questions. Points and key words follow the NCERT books (Class 8 ch 2 and ch 3); see docs/pyq/microbes.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/microbes.mjs), made after the NCERT pictures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const MICROBES = 'NCERT Class 8 Science Curiosity, Ch 2 The Invisible Living World';
const HEALTH = 'NCERT Class 8 Science Curiosity, Ch 3 Health: The Ultimate Treasure';

export const DIFFERENCES: Difference[] = [
  {
    id: 'bacteria-virus',
    ask: 'Differentiate between bacteria and viruses.',
    heads: ['Bacteria', 'Viruses'],
    idea: ['Living things made of one cell', 'Not cells; multiply only inside a living cell'],
    sides: [draw('A bacterium (one cell)', 'bacterium'), draw('A virus (drawn far larger)', 'virus')],
    points: [
      { what: 'Cell', a: 'One cell (unicellular)', b: 'No cell at all (acellular)' },
      { what: 'Made of', a: 'Cell wall, cell membrane, cytoplasm, nucleoid', b: 'Genetic material inside a protein coat' },
      { what: 'Multiplying', a: 'On their own, e.g. in milk or soil', b: 'Only inside a living cell' },
      { what: 'Antibiotics', a: 'Kill them', b: 'Do not work on them' },
      { what: 'Diseases', a: 'Cholera, typhoid, tuberculosis', b: 'Common cold, chickenpox, measles, dengue' },
    ],
    remember: 'A bacterium is a tiny cell that lives on its own. A virus is not a cell: it must get inside a living cell to multiply.',
    source: `${MICROBES} (Table 2.2, "Ever heard of"); ${HEALTH} (Table 3.1, antibiotics); Class 9 Ch 2 (virus: protein coat)`,
  },
  {
    id: 'useful-harmful',
    ask: 'Differentiate between useful and harmful microorganisms.',
    heads: ['Useful', 'Harmful'],
    idea: ['Help us and clean the environment', 'Cause disease or spoil food'],
    sides: [draw('Useful: Rhizobium in root nodules', 'useful'), draw('Harmful: mould spoiling a fruit', 'harmful')],
    points: [
      { what: 'Effect', a: 'Help us and nature', b: 'Cause disease; spoil food' },
      { what: 'In food', a: 'Make curd and bread', b: 'Spoil bread and fruit' },
      { what: 'In soil', a: 'Rhizobium traps nitrogen', b: 'Some cause plant diseases' },
      { what: 'In our body', a: 'Gut bacteria help digestion', b: 'Cause cholera, TB, malaria' },
      { what: 'Examples', a: 'Lactobacillus, yeast, Rhizobium', b: 'Bread mould; cholera bacteria' },
    ],
    remember: 'Friends make curd, bread and manure. Germs (pathogens) make us ill or make food rot.',
    source: `${MICROBES} (2.4, 2.4.1, 2.4.2, Fig. 2.9, Fig. 2.12); ${HEALTH} (3.4)`,
  },
  {
    id: 'yeast-mould',
    ask: 'Differentiate between yeast and bread mould.',
    heads: ['Yeast', 'Bread mould'],
    idea: ['A fungus made of one cell', 'A fungus made of many cells, as threads'],
    sides: [draw('Yeast cells, one budding', 'yeast'), draw('Bread mould on bread', 'mould')],
    points: [
      { what: 'Cells', a: 'One (unicellular)', b: 'Many (multicellular)' },
      { what: 'Looks like', a: 'Separate oval cells', b: 'Branched threads with sac-like heads' },
      { what: 'New ones form by', a: 'Budding: a small bud grows on the parent', b: 'Threads spreading over the food' },
      { what: 'Use or harm', a: 'Makes bread and cake dough rise', b: 'Spoils bread and fruit' },
      { what: 'Alike', a: 'A fungus: cell wall, no chlorophyll', b: 'A fungus: cell wall, no chlorophyll' },
    ],
    remember: 'Yeast: one cell that buds. Mould: a mat of threads with round heads, like tiny pins on old bread.',
    source: `${MICROBES} (Table 2.2, 2.5); Class 9 Ch 11 (budding)`,
  },
  {
    id: 'communicable-noncommunicable',
    ask: 'Differentiate between communicable and non-communicable diseases.',
    heads: ['Communicable', 'Non-communicable'],
    idea: ['Caused by germs; spread to others', 'Not caused by germs; do not spread'],
    points: [
      { what: 'Cause', a: 'Pathogens (germs)', b: 'Lifestyle, diet, environment' },
      { what: 'Spread', a: 'Person to person: air, water, food, insects', b: 'Do not spread' },
      { what: 'Examples', a: 'Typhoid, dengue, flu, chickenpox', b: 'Cancer, diabetes, asthma' },
      { what: 'Prevention', a: 'Hygiene, clean water, vaccination', b: 'Balanced diet, regular exercise' },
    ],
    remember: '"Communicate" means pass on: communicable diseases pass from person to person. Non-communicable ones do not.',
    source: `${HEALTH} (3.4, 3.4.1, 3.4.2, Table 3.1, Table 3.2)`,
  },
  {
    id: 'vaccine-antibiotic',
    ask: 'Differentiate between a vaccine and an antibiotic.',
    heads: ['Vaccine', 'Antibiotic'],
    idea: ['Prevents a disease before it happens', 'Treats an infection by killing bacteria'],
    points: [
      { what: 'Given', a: 'Before falling ill (preventive)', b: 'After falling ill (to cure)' },
      { what: 'How it works', a: 'Trains the immune system to fight germs', b: 'Kills the bacteria' },
      { what: 'Works against', a: 'Viruses and bacteria', b: 'Only bacteria; not viruses or protozoa' },
      { what: 'Example', a: 'Polio drops, tetanus injection', b: 'Penicillin (first found in a mould)' },
    ],
    remember: 'Vaccine before, antibiotic after. And antibiotics are for bacteria only: they do not cure a cold (virus).',
    source: `${HEALTH} (3.5: immunity, vaccines, antibiotics, penicillin)`,
  },
];
