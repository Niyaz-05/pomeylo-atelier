/** "Differentiate between" questions. Points and key words follow the NCERT book (Sound Waves); see docs/pyq/ear.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/ear.mjs), made after NCERT Class 9 Figs. 10.18, 10.20 and 10.24. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 9 Science (Exploration), Ch. 10 Sound Waves: Characteristics and Applications';

export const DIFFERENCES: Difference[] = [
  {
    id: 'infra-ultra',
    ask: 'Differentiate between infrasound and ultrasound.',
    heads: ['Infrasound', 'Ultrasound'],
    idea: ['Too low for humans to hear', 'Too high for humans to hear'],
    sides: [draw('Infrasound: below the human range', 'infrasound'), draw('Ultrasound: above the human range', 'ultrasound')],
    points: [
      { what: 'Frequency', a: 'Below 20 Hz', b: 'Above 20 kHz (20,000 Hz)' },
      { what: 'Humans', a: 'Cannot hear it', b: 'Cannot hear it' },
      { what: 'Animals that hear it', a: 'Elephants', b: 'Dogs, cats, bats, dolphins' },
    ],
    remember: 'INFRA = under (below 20 Hz), ULTRA = beyond (above 20,000 Hz). Humans hear only in between.',
    source: 'NCERT Class 9 Science (Exploration), Ch. 10 (audible range, infrasonic and ultrasonic waves)',
  },
  {
    id: 'loud-soft',
    ask: 'Differentiate between a loud sound and a soft sound.',
    heads: ['Loud sound', 'Soft sound'],
    idea: ['Large amplitude', 'Small amplitude'],
    sides: [draw('Loud: large amplitude', 'loud'), draw('Soft: small amplitude', 'soft')],
    points: [
      { what: 'Amplitude', a: 'Large', b: 'Small' },
      { what: 'Energy carried', a: 'More', b: 'Less' },
      { what: 'Change in density', a: 'Large', b: 'Small' },
      { what: 'Example', a: 'Firecrackers (over 100 dB)', b: 'Rustling leaves (a few dB)' },
    ],
    remember: 'Loudness = amplitude: a tall wave is a loud sound, a short wave is a soft sound.',
    source: BOOK,
  },
  {
    id: 'high-low-pitch',
    ask: 'Differentiate between a high-pitch sound and a low-pitch sound.',
    heads: ['High pitch', 'Low pitch'],
    idea: ['Shrill sound, high frequency', 'Deep sound, low frequency'],
    sides: [draw('High pitch: waves close together', 'high-pitch'), draw('Low pitch: waves spread out', 'low-pitch')],
    points: [
      { what: 'Frequency', a: 'Higher', b: 'Lower' },
      { what: 'Wavelength', a: 'Shorter', b: 'Longer' },
      { what: 'Sounds', a: 'Shrill', b: 'Deep' },
      { what: 'Examples', a: 'Whistle, siren', b: 'Thunder, aircraft rumble' },
    ],
    remember: 'Pitch = frequency. Whistle: waves crowded together. Thunder: waves spread far apart.',
    source: BOOK,
  },
  {
    id: 'eardrum-cochlea',
    ask: 'Differentiate between the eardrum and the cochlea.',
    heads: ['Eardrum', 'Cochlea'],
    idea: ['Thin membrane that vibrates', 'Coil that makes electrical signals'],
    sides: [draw('Ear: the eardrum', 'eardrum'), draw('Ear: the cochlea', 'cochlea')],
    points: [
      { what: 'What it is', a: 'A thin membrane', b: 'A coiled tube like a snail shell', beyond: true },
      { what: 'Where', a: 'At the end of the ear canal', b: 'Deep inside, after the tiny bones', beyond: true },
      { what: 'Job', a: 'Vibrates when sound arrives', b: 'Converts vibrations into electrical signals' },
      { what: 'Passes the message to', a: 'The tiny bones', b: 'The brain, through a nerve' },
    ],
    remember: 'Sound order: eardrum (drum beats) → tiny bones (make it stronger) → cochlea (signal) → brain.',
    source: 'NCERT Class 9 Science (Exploration), Ch. 10, "Ready to Go Beyond" box and Fig. 10.24',
  },
];
