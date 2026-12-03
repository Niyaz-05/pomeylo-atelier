/** The route of the blood through both loops, and how the beating heart is timed. */
export type Focus = 'heart' | 'lungs' | 'body';
export interface Stage { id: string; name: string; rich: boolean; focus: Focus; text: string }

export const STAGES: Stage[] = [
  { id: 'right-atrium', name: 'Right atrium', rich: false, focus: 'heart', text: 'Oxygen-poor blood (blue) returns from the body through the vena cava into the right atrium.' },
  { id: 'right-ventricle', name: 'Right ventricle', rich: false, focus: 'heart', text: 'The right atrium squeezes. Blood passes a valve into the right ventricle.' },
  { id: 'lungs', name: 'Lungs', rich: false, focus: 'lungs', text: 'The right ventricle pumps the blood through the pulmonary artery to the lungs.' },
  { id: 'left-atrium', name: 'Left atrium', rich: true, focus: 'heart', text: 'In the lungs the blood takes in oxygen and gives out carbon dioxide. Pulmonary veins carry it (red) to the left atrium.' },
  { id: 'left-ventricle', name: 'Left ventricle', rich: true, focus: 'heart', text: 'The left atrium squeezes. Blood passes a valve into the left ventricle.' },
  { id: 'body', name: 'Body', rich: true, focus: 'body', text: 'The left ventricle pumps the blood through the aorta to the whole body, where oxygen is used.' },
];

export const ROUTE = STAGES.map((s) => s.id);

/** The challenge: tap the places in order, starting with the blood leaving the body. */
export function follow(done: string[], tapped: string): { done: string[]; right: boolean } {
  const right = ROUTE[done.length] === tapped;
  return { done: right ? [...done, tapped] : done, right };
}

/** How squeezed the atria and ventricles are (0 to 1) a fraction `t` of the way through one beat. */
export function squeeze(t: number): { atria: number; ventricles: number } {
  const u = ((t % 1) + 1) % 1;
  const bump = (from: number, to: number) => (u > from && u < to ? Math.sin((Math.PI * (u - from)) / (to - from)) : 0);
  return { atria: bump(0, 0.22), ventricles: bump(0.22, 0.6) };
}

export const PACE = [
  { id: 'rest', name: 'Resting', beats: 1.1, text: 'At rest the heart beats steadily.' },
  { id: 'walk', name: 'Walking', beats: 1.5, text: 'Muscles need a little more oxygen, so the heart beats faster.' },
  { id: 'run', name: 'Running', beats: 2.2, text: 'Muscles need much more oxygen. The heart beats faster and you breathe faster.' },
] as const;
