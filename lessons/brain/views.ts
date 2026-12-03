/** What each 3D view shows. Data only, so that it can be tested. */
import type { Part } from './brain';

export const PART_NAMES: Record<Part, string> = {
  fore: 'Fore-brain', hunger: 'Hunger part', mid: 'Mid-brain', pons: 'Pons', cerebellum: 'Cerebellum', medulla: 'Medulla', hind: 'Hind-brain',
  skull: 'Skull', backbone: 'Backbone', cord: 'Spinal cord', brain: 'Brain', 'brain-nerves': 'Nerves from the brain', 'cord-nerves': 'Spinal nerves',
};
/** Nodes of body.glb that make up a part. Parts of the brain itself come from brain.glb (see brain.ts). */
export const BODY_NODES: Partial<Record<Part, string[]>> = {
  skull: ['skull'], backbone: ['backbone'], cord: ['spinal-cord'], 'brain-nerves': ['eye-nerves', 'long-nerves'], 'cord-nerves': ['nerves'],
};

export interface Photo { image: string; size: [number, number]; at: [number, number]; from: string; span: number }
export interface Shown {
  id: Part; text: string; beyond?: boolean; name?: string;
  real?: Photo;
  /** Where its number goes, in the body's metres, when the best place cannot be worked out from the shape. */
  spot?: [number, number, number];
}
export interface View {
  id: string; label: string; note: string;
  parts: Shown[];
  /** Parts drawn but not named. */
  also?: Part[];
  /** Parts drawn faintly, as glass. A chosen one turns solid. */
  ghost?: Part[];
  /** The see-through skin of the body, and the faint other bones. */
  skin?: boolean; bones?: boolean;
  /** Cut down the middle: only the right half is kept, seen from the cut side. */
  cut?: boolean;
  /** Regions in soft colours, to tell them apart. */
  tint?: boolean;
  /** Direction the model is first seen from. The face points to +z, the body's left is +x. */
  from: [number, number, number];
  /** What must fit in the picture: the parts shown, or this box (lowest and highest height, width, in metres). */
  frame?: [number, number, number];
}

const sag = (at: [number, number], span = 260): Photo => ({ image: '/img/sagittal.webp', size: [1024, 768], at, span, from: 'a brain cut in half' });
const sheep = (at: [number, number], span: number): Photo => ({ image: '/img/sheep.webp', size: [1440, 1300], at, span, from: 'a sheep’s brain' });
const mri = (at: [number, number], span = 280): Photo => ({ image: '/img/mri.webp', size: [720, 768], at, span, from: 'MRI scan' });

const SKULL: Shown = { id: 'skull', text: 'A box of bone round the brain. It protects it from knocks.' };
const CORD: Shown = { id: 'cord', text: 'A long bundle of nerve tissue running down from the brain, inside the backbone.' };
const FORE: Shown = { id: 'fore', text: 'The largest part. It thinks, has areas for hearing, smell and sight, and orders the movements you choose.' };
const MID: Shown = { id: 'mid', text: 'A small part between the fore-brain and hind-brain. With the hind-brain it controls many involuntary actions.' };
const HIND: Shown = { id: 'hind', text: 'The back and lower part of the brain. It includes the cerebellum and the medulla.' };
const CEREBELLUM: Shown = { id: 'cerebellum', text: 'Part of the hind-brain. It makes movements precise and looks after posture and balance.' };
const MEDULLA: Shown = { id: 'medulla', text: 'Part of the hind-brain, joined to the spinal cord. It controls blood pressure, salivation and vomiting.' };

export const BRAIN_VIEWS: View[] = [
  {
    id: 'head', label: 'In the head', from: [0.95, 0.08, 0.42], tint: true, skin: true, bones: true, frame: [1.47, 1.73, 0.25],
    parts: [FORE, CEREBELLUM, MEDULLA, { ...CORD, spot: [0, 1.49, -0.033] }, { ...SKULL, spot: [0, 1.71, 0.005] }], also: ['mid', 'pons', 'backbone'], ghost: ['skull', 'backbone'],
    note: 'A see-through head built from real anatomy data; the spinal cord is drawn in. Drag to turn it.',
  },
  {
    id: 'outside', label: 'Outside', from: [0.95, 0.18, 0.3],
    parts: [
      { ...FORE, real: sheep([330, 640], 520) },
      { ...CEREBELLUM, real: sheep([1015, 250], 520) },
      MEDULLA,
    ], also: ['mid', 'pons'],
    note: 'A real human brain model, seen from the left side. Tap the fore-brain or cerebellum to see a real photo.',
  },
  {
    id: 'three', label: '3 regions', from: [1, 0.06, 0.12], tint: true, ghost: ['fore'],
    parts: [FORE, MID, HIND],
    note: 'The fore-brain is see-through here, so the mid-brain inside shows. Colours are added to tell the regions apart.',
  },
  {
    id: 'cut', label: 'Cut in half', from: [1, 0, 0], cut: true,
    parts: [
      { ...FORE, real: sag([330, 215], 480) },
      { id: 'hunger', beyond: false, text: 'A separate part of the fore-brain senses hunger and fullness. Its name, hypothalamus, is beyond the book.', real: sag([462, 390], 330) },
      { ...MID, real: sag([560, 440], 330) },
      { id: 'pons', beyond: true, text: 'The rounded bulge of the hind-brain, in front of the cerebellum.', real: sag([575, 585], 340) },
      { ...MEDULLA, real: sag([640, 660], 340) },
      { ...CEREBELLUM, real: sag([840, 560], 440) },
    ],
    note: 'The same model cut down the middle, seen from the cut side. The face would be on your left.',
  },
];

export const NERVE_VIEWS: View[] = [
  {
    id: 'central', label: 'Central', from: [0.4, 0.04, 1], skin: true, bones: true, frame: [1.0, 1.74, 0.42],
    parts: [
      { id: 'brain', text: 'The main coordinating centre of the body. It is part of the central nervous system.' },
      { ...CORD, text: 'It runs from the brain down inside the backbone. Brain and spinal cord together make the central nervous system.' },
    ], also: ['backbone', 'cord-nerves', 'brain-nerves'], ghost: ['backbone', 'cord-nerves', 'brain-nerves'],
    note: 'Central nervous system: brain and spinal cord. The cord is drawn into a body built from real anatomy data.',
  },
  {
    id: 'peripheral', label: 'Peripheral', from: [0.04, 0.02, 1], skin: true, bones: true, frame: [0.0, 1.74, 0.7],
    parts: [
      { id: 'brain-nerves', text: 'Nerves that start from the brain (cranial nerves). They belong to the peripheral nervous system.', spot: [-0.028, 1.33, 0.03] },
      { id: 'cord-nerves', text: 'Nerves that start from the spinal cord (spinal nerves). They reach the arms, legs and body wall. They are peripheral too.', spot: [0.215, 1.12, -0.01] },
    ], also: ['brain', 'cord'], ghost: ['brain', 'cord'],
    note: 'Peripheral nervous system: the nerves. Only the main ones are drawn, to show where they run.',
  },
  {
    id: 'protect', label: 'Protection', from: [1, 0.06, 0.16], skin: true, frame: [1.38, 1.73, 0.28],
    parts: [
      { ...SKULL, spot: [0.02, 1.708, -0.035], text: 'The brain sits in a bony box, the skull. Inside it, a cushion of fluid also protects the brain (not shown here).', real: mri([335, 62]) },
      { id: 'backbone', spot: [0, 1.49, -0.064], text: 'The backbone (vertebral column) is a chain of bones that protects the spinal cord.', real: mri([395, 600], 360) },
      { ...CORD, spot: [0, 1.535, -0.032], real: mri([447, 575], 360) },
      { id: 'brain', text: 'Soft tissue, kept safe by bone and a fluid cushion.', real: mri([350, 205], 420) },
    ], ghost: ['skull', 'backbone'],
    note: 'Skull and backbone are see-through here. Tap a number to compare with a real MRI scan of a head.',
  },
];

/** The two views of the jobs page: the brain cut in half, where every choice can be seen. */
export const JOB_VIEW: View = {
  ...BRAIN_VIEWS[3]!, id: 'jobs', tint: true,
  parts: [
    { ...FORE, name: 'Fore-brain' },
    { id: 'hunger', text: 'A separate part of the fore-brain. It senses hunger and fullness.' },
    { ...MID, text: 'With the hind-brain it controls many involuntary actions.' },
    { ...CEREBELLUM },
    { ...MEDULLA },
  ], also: ['pons'],
  note: 'A brain model cut down the middle, in added colours. Real parts work together; this shows which part leads each job.',
};
