/** The substances that move over the microscope photograph. */

export type Gas = 'water' | 'co2' | 'o2' | 'sugar' | 'light';
/** Each substance has its own colour and its own shape, so colour is never the only clue. Shapes fit a circle of radius 1. */
export const GAS: Record<Gas, { label: string; colour: string; shape: string }> = {
  water: { label: 'Water', colour: '#2f9bff', shape: 'M0 -1.25C.35 -.65 .9 -.15 .9 .35A.9 .9 0 0 1-.9 .35C-.9 -.15-.35 -.65 0 -1.25Z' },
  co2: { label: 'Carbon dioxide', colour: '#9a6bff', shape: 'M0 -1.15 1.1 .8H-1.1Z' },
  o2: { label: 'Oxygen', colour: '#ff5a3c', shape: 'M0 -1A1 1 0 1 1 0 1A1 1 0 1 1 0 -1ZM0 -.4A.4 .4 0 1 0 0 .4A.4 .4 0 1 0 0 -.4Z' },
  sugar: { label: 'Sugar', colour: '#ffb000', shape: 'M0 -1.1 .95 -.55V.55L0 1.1-.95 .55V-.55Z' },
  light: { label: 'Sunlight', colour: '#ffe14d', shape: 'M.35 -1.2 .65 -1-.35 1.2-.65 1Z' },
};

/** How strong each flow is for a leaf state, 0 to 1. */
export function flowStrength(input: { light: number; water: number; co2: number }, s: { stomata: number; rate: number; netOxygen: number }): Record<Gas, number> {
  return {
    water: input.water * (0.25 + 0.75 * s.stomata),
    co2: input.co2 * s.stomata * Math.min(1, s.rate * 1.5),
    o2: Math.max(0, s.netOxygen),
    sugar: s.rate,
    light: input.light,
  };
}
