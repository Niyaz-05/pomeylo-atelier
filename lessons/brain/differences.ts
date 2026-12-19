/** "Differentiate between" questions. Points and key words follow the NCERT book (Control and Coordination); see docs/pyq/brain.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/brain.mjs), made after NCERT Fig. 6.3. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.1.2 Human Brain)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'fore-cerebellum',
    ask: 'Differentiate between the cerebrum (fore-brain) and the cerebellum.',
    heads: ['Fore-brain', 'Cerebellum'],
    idea: ['The thinking part (fore-brain)', 'Keeps movement precise and balanced'],
    sides: [draw('Brain cut down the middle: fore-brain', 'forebrain'), draw('Brain cut down the middle: cerebellum', 'cerebellum')],
    points: [
      { what: 'Part of', a: 'Fore-brain', b: 'Hind-brain' },
      { what: 'Position', a: 'Top and front; largest part', b: 'Back, below the fore-brain' },
      { what: 'Main job', a: 'Thinking; hearing, smell, sight', b: 'Precise voluntary actions' },
      { what: 'Other jobs', a: 'Controls voluntary muscles; hunger centre', b: 'Keeps posture and balance of the body' },
      { what: 'Example', a: 'Deciding to move a chair', b: 'Walking in a straight line, riding a bicycle' },
    ],
    remember: 'Fore-brain = forward thinking. CereBELLum = balance (riding a bicycle without falling).',
    source: BOOK,
  },
  {
    id: 'voluntary-involuntary',
    ask: 'Differentiate between voluntary and involuntary actions.',
    heads: ['Voluntary', 'Involuntary'],
    idea: ['We think and decide to do it', 'Happens without our thinking about it'],
    sides: [draw('Voluntary: the fore-brain gives the order', 'voluntary'), draw('Involuntary: the medulla controls it', 'involuntary')],
    points: [
      { what: 'Thinking', a: 'Based on deciding what to do next', b: 'No thinking control over it' },
      { what: 'Controlled by', a: 'Fore-brain (motor areas)', b: 'Mid-brain and hind-brain (medulla)' },
      { what: 'Can we stop it at will?', a: 'Yes', b: 'Not easily, even if we want to' },
      { what: 'Examples', a: 'Writing, talking, moving a chair', b: 'Heart beat, blood pressure, salivation' },
    ],
    remember: 'Voluntary = "volunteer": you choose. Involuntary runs on its own, like your heart beating while you sleep.',
    source: BOOK,
  },
  {
    id: 'cns-pns',
    ask: 'Differentiate between the central (CNS) and peripheral (PNS) nervous system.',
    heads: ['Central', 'Peripheral'],
    idea: ['Brain and spinal cord: the main centre', 'Nerves that link the centre to the body'],
    sides: [draw('Central nervous system', 'cns'), draw('Peripheral nervous system', 'pns')],
    points: [
      { what: 'Made of', a: 'Brain and spinal cord', b: 'Cranial nerves and spinal nerves' },
      { what: 'Where', a: 'In the middle of the body', b: 'Spread out to all parts of the body' },
      { what: 'Job', a: 'Receives information and integrates it', b: 'Carries messages between CNS and body' },
      { what: 'Protection', a: 'Skull (brain) and backbone (spinal cord)', b: 'No bony box round the nerves' },
    ],
    remember: 'Central = the centre (brain + spinal cord). Peripheral = the edges: cranial nerves from the brain, spinal nerves from the cord.',
    source: BOOK,
  },
  {
    id: 'cerebellum-medulla',
    ask: 'Differentiate between the cerebellum and the medulla.',
    heads: ['Cerebellum', 'Medulla'],
    idea: ['Fine-tunes the movements we choose', 'Runs actions we do not choose'],
    sides: [draw('Cerebellum, at the back', 'cerebellum'), draw('Medulla, joining the spinal cord', 'medulla')],
    points: [
      { what: 'Part of', a: 'Hind-brain', b: 'Hind-brain' },
      { what: 'Position', a: 'At the back, below the fore-brain', b: 'Lowest part; joins the spinal cord' },
      { what: 'Controls', a: 'Precision of voluntary actions', b: 'Involuntary actions' },
      { what: 'Examples', a: 'Posture, balance, picking up a pencil', b: 'Blood pressure, salivation, vomiting' },
    ],
    remember: 'Both are hind-brain. Cerebellum = balance; Medulla = mouth watering (salivation) and other involuntary jobs.',
    source: BOOK,
  },
];
