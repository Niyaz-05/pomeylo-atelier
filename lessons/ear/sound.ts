/** The simple rules behind the "path of sound" model (docs/SYLLABUS.md, section 19). Not a physics simulation. */
export type Loudness = 'soft' | 'loud';
export type Medium = 'air' | 'vacuum';
export interface Setting { hz: number; loudness: Loudness; medium: Medium }

/** About what people can hear; it varies and shrinks with age. */
export const RANGE = [20, 20_000] as const;
export const PITCHES = [10, 200, 2000, 30_000] as const;
export const hzText = (hz: number) => `${hz.toLocaleString('en-US')} Hz`;

export const kind = (hz: number) => (hz < RANGE[0] ? 'infrasound' : hz > RANGE[1] ? 'ultrasound' : 'audible');
export const heard = (s: Setting) => s.medium === 'air' && kind(s.hz) === 'audible';

export function explain(s: Setting): string {
  if (s.medium === 'vacuum') return 'Empty space: nothing carries the vibration, so no sound reaches the ear.';
  if (kind(s.hz) === 'infrasound') return `${hzText(s.hz)} is infrasound: too low for a person to hear.`;
  if (kind(s.hz) === 'ultrasound') return `${hzText(s.hz)} is ultrasound: too high for a person to hear.`;
  return `Heard: a ${s.loudness}, ${s.hz < 1000 ? 'low' : 'high'} sound.`;
}

/** The stations, in order. Each id is also the id of the model part that lights up. */
export const STATIONS = [
  { id: 'pinna', name: 'Outer ear', text: 'The pinna collects the sound, which is a vibration of the air.' },
  { id: 'canal', name: 'Ear canal', text: 'The vibrating air moves along the canal.' },
  { id: 'eardrum', name: 'Eardrum', text: 'The vibrating air makes the eardrum vibrate.' },
  { id: 'bones', name: 'Three tiny bones', text: 'The ossicles pass the vibration on and make it stronger.' },
  { id: 'cochlea', name: 'Cochlea', text: 'Liquid inside vibrates. Receptor cells turn this into nerve signals.' },
  { id: 'nerve', name: 'Auditory nerve', text: 'Signals, not sound, travel along the nerve to the brain.' },
] as const;

export const CHALLENGES = [
  { id: 'high', text: 'Too high to hear', met: (s: Setting) => s.medium === 'air' && kind(s.hz) === 'ultrasound' },
  { id: 'low', text: 'Too low to hear', met: (s: Setting) => s.medium === 'air' && kind(s.hz) === 'infrasound' },
  { id: 'loud', text: 'Loud, low and heard', met: (s: Setting) => heard(s) && s.loudness === 'loud' && s.hz < 1000 },
  { id: 'space', text: 'Silence 2,000 Hz, same pitch', met: (s: Setting) => s.medium === 'vacuum' && s.hz === 2000 },
] as const;

export const ORDER = { q: 'What comes just after the eardrum?', options: ['Cochlea', 'Three tiny bones', 'Auditory nerve'], right: 'Three tiny bones' };
