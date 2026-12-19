/** "Differentiate between" questions. Points and key words follow the NCERT book (Class 9 ch 3, Tissues in Action); see docs/pyq/animal-tissues.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/animal-tissues.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 9 Science Exploration, Ch 3 Tissues in Action';

export const DIFFERENCES: Difference[] = [
  {
    id: 'skeletal-smooth',
    ask: 'Differentiate between skeletal (striated) muscle and smooth muscle.',
    heads: ['Skeletal muscle', 'Smooth muscle'],
    idea: ['Voluntary: moves the bones when we want', 'Involuntary: works on its own in organs'],
    sides: [draw('Skeletal muscle fibres', 'skeletal'), draw('Smooth muscle cells', 'smooth')],
    points: [
      { what: 'Shape of cells', a: 'Long, cylindrical, unbranched fibres', b: 'Spindle-shaped' },
      { what: 'Nuclei', a: 'Many in each fibre (multinucleate)', b: 'Single nucleus' },
      { what: 'Striations', a: 'Present (light and dark bands)', b: 'Absent' },
      { what: 'Control', a: 'Voluntary', b: 'Involuntary' },
      { what: 'Found in', a: 'Attached to the skeleton (bones)', b: 'Stomach, intestines (organs)' },
    ],
    remember: 'Skeletal = striped, many nuclei, my choice. Smooth = spindle, one nucleus, works by itself (digestion).',
    source: `${BOOK} (3.3.3, Fig. 3.13)`,
  },
  {
    id: 'tendon-ligament',
    ask: 'Differentiate between tendons and ligaments.',
    heads: ['Tendon', 'Ligament'],
    idea: ['Joins a muscle to a bone', 'Joins a bone to another bone'],
    sides: [draw('Tendon at the knee', 'tendon'), draw('Ligaments at the knee', 'ligament')],
    points: [
      { what: 'Connects', a: 'Muscle to bone', b: 'Bone to bone' },
      { what: 'Job', a: 'Passes the pull of the muscle to the bone', b: 'Holds bones together at a joint' },
      { what: 'Effect on movement', a: 'Brings about movement', b: 'Limits movement; prevents dislocation' },
      { what: 'Kind of tissue', a: 'Connective tissue: strong, flexible band', b: 'Connective tissue' },
    ],
    remember: 'Tendon: muscle To bone. Ligament: Links bone to bone and stops the joint going too far.',
    source: `${BOOK} (Table 3.4, Fig. 3.12 c, 3.4)`,
  },
  {
    id: 'skeletal-cardiac',
    ask: 'Differentiate between skeletal muscle and cardiac muscle.',
    heads: ['Skeletal muscle', 'Cardiac muscle'],
    idea: ['Voluntary muscle on the bones', 'Involuntary muscle found only in the heart'],
    sides: [draw('Skeletal muscle fibres', 'skeletal'), draw('Cardiac muscle fibres', 'cardiac')],
    points: [
      { what: 'Fibres', a: 'Cylindrical, unbranched', b: 'Cylindrical, branched' },
      { what: 'Nuclei', a: 'Many in each fibre', b: 'Single nucleus' },
      { what: 'Striations', a: 'Clear light and dark bands', b: 'Faint' },
      { what: 'Control', a: 'Voluntary', b: 'Involuntary' },
      { what: 'Found in', a: 'Attached to the bones', b: 'Only in the heart wall' },
    ],
    remember: 'The heart never rests, so cardiac muscle is involuntary and never tires; its fibres branch and join.',
    source: `${BOOK} (3.3.3, Fig. 3.13)`,
  },
  {
    id: 'bone-cartilage',
    ask: 'Differentiate between bone and cartilage.',
    heads: ['Bone', 'Cartilage'],
    idea: ['Hard and rigid: gives strength and support', 'Soft and flexible: cushions the ends of bones'],
    sides: [draw('Bone under a microscope', 'bone'), draw('Cartilage under a microscope', 'cartilage')],
    points: [
      { what: 'Matrix', a: 'Rigid, with calcium and phosphorus', b: 'Soft and jelly-like' },
      { what: 'Feel', a: 'Hard and rigid (elbow)', b: 'Soft, flexible, springs back (ear, nose)' },
      { what: 'Job', a: 'Strength, support and protection', b: 'Flexibility; cushions bone ends' },
      { what: 'Found in', a: 'The skeleton', b: 'Ends of bones, ear, nose, between vertebrae' },
    ],
    remember: 'Press your ear: it bends and springs back (cartilage). Tap your elbow: hard (bone).',
    source: `${BOOK} (Table 3.4, 3.4.1)`,
  },
  {
    id: 'blood-bone',
    ask: 'Blood and bone are both connective tissues. How do they differ?',
    heads: ['Blood', 'Bone'],
    idea: ['A fluid connective tissue', 'A hard connective tissue'],
    sides: [draw('Blood', 'blood'), draw('Bone under a microscope', 'bone')],
    points: [
      { what: 'Matrix', a: 'Plasma: watery, fluid', b: 'Hard, solid and rigid' },
      { what: 'Cells', a: 'RBCs, WBCs and platelets float in plasma', b: 'Bone cells set in the hard matrix', beyond: true },
      { what: 'Job', a: 'Carries nutrients, gases, hormones', b: 'Supports and protects the body' },
      { what: 'How it connects', a: 'Links body parts by transport', b: 'Joins the body into a frame' },
    ],
    remember: 'Same family, different matrix: blood\'s is liquid so it flows; bone\'s is hard so it holds you up.',
    source: `${BOOK} (3.3.2, Fig. 3.12 a)`,
  },
];
