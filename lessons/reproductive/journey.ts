/**
 * The egg's journey as far as the school book tells it: an ovary releases an egg; in the fallopian tube it
 * is fertilised or not; the embryo settles in the uterus lining, or the lining is shed.
 * `time` runs from 0 to 1. It shows the order of events, not real hours or days.
 */
export type Step = 'released' | 'tube' | 'fertilised' | 'unfertilised' | 'moving' | 'implanted' | 'growing' | 'shed';
export type Goal = 'meet' | 'settle' | 'shed';

/** Moments on the 0 to 1 time line. */
export const IN_TUBE = 0.08, MEET = 0.36, MOVE = 0.5, ARRIVE = 0.76, LATER = 0.92;

const between = (time: number, from: number, to: number) => Math.min(1, Math.max(0, (time - from) / (to - from)));

export interface State {
  step: Step;
  /** How far along the first part of the path (ovary to the meeting place), 0 to 1. */
  toMeet: number;
  /** How far along the second part (meeting place to the uterus), 0 to 1. */
  toUterus: number;
  /** How much of the lining has been shed, 0 to 1. */
  shed: number;
}

export function journey(fertilised: boolean, time: number): State {
  const t = Math.min(1, Math.max(0, time));
  const step: Step = t < IN_TUBE ? 'released' : t < MEET ? 'tube' : t < MOVE ? (fertilised ? 'fertilised' : 'unfertilised')
    : t < ARRIVE ? 'moving' : !fertilised ? 'shed' : t < LATER ? 'implanted' : 'growing';
  return { step, toMeet: between(t, 0, MEET), toUterus: between(t, MOVE, ARRIVE), shed: fertilised ? 0 : between(t, ARRIVE, 1) };
}

export function explain(fertilised: boolean, time: number): { head: string; why: string } {
  switch (journey(fertilised, time).step) {
    case 'released': return { head: 'An egg is released', why: 'An ovary releases an egg, usually one a month.' };
    case 'tube': return { head: 'In the fallopian tube', why: 'The egg passes into the fallopian tube beside the ovary.' };
    case 'fertilised': return { head: 'Fertilisation', why: 'A sperm joins the egg in the fallopian tube. This forms a zygote.' };
    case 'unfertilised': return { head: 'Not fertilised', why: 'No sperm joins the egg, so no zygote is formed.' };
    case 'moving': return fertilised
      ? { head: 'On to the uterus', why: 'The zygote forms an embryo, which moves to the uterus.' }
      : { head: 'On to the uterus', why: 'The egg was not fertilised, so no embryo forms.' };
    case 'implanted': return { head: 'Implantation', why: 'The embryo settles in the lining of the uterus.' };
    case 'growing': return { head: 'Pregnancy', why: 'The embryo grows into a foetus, supplied by the placenta. This takes about nine months.' };
    default: return { head: 'Menstruation', why: 'The uterus lining is shed and leaves through the vagina. This is normal and lasts a few days.' };
  }
}

/** The challenge met by what is on screen now, if any. */
export function goal(fertilised: boolean, time: number): Goal | null {
  const { step } = journey(fertilised, time);
  if (step === 'fertilised') return 'meet';
  if (step === 'growing') return 'settle';
  return step === 'shed' && time >= 1 ? 'shed' : null;
}
