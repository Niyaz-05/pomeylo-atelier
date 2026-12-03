/**
 * Follow the food: where a mouthful goes, which juice meets it there and what has happened to its
 * starch, protein or fat. Facts: docs/SYLLABUS.md, section 14. No timings are given, because the
 * syllabus has none.
 */

export type Food = 'starch' | 'protein' | 'fat';
export type StationId = 'mouth' | 'foodpipe' | 'stomach' | 'small' | 'villi' | 'large' | 'rectum';
/** How far the chosen food has got. */
export type Stage = 'whole' | 'part' | 'done' | 'blood';

export const FOODS: { id: Food; name: string; examples: string }[] = [
  { id: 'starch', name: 'Starch', examples: 'rice, bread' },
  { id: 'protein', name: 'Protein', examples: 'dal, egg' },
  { id: 'fat', name: 'Fat', examples: 'ghee, butter' },
];

export interface Station {
  id: StationId;
  name: string;
  /** What happens to any mouthful here. */
  text: string;
  /** Said under the 3D picture. */
  caption: string;
}

export const STATIONS: Station[] = [
  { id: 'mouth', name: 'Mouth', text: 'Teeth crush the food. Saliva from the salivary glands wets it.', caption: 'The pale blue dots show saliva coming from the salivary glands.' },
  { id: 'foodpipe', name: 'Food pipe', text: 'Wave-like muscle squeezes (peristalsis) push the food down to the stomach.', caption: 'The squeeze behind the food is drawn stronger than real, so that you can see it.' },
  { id: 'stomach', name: 'Stomach', text: 'Gastric juice has acid, pepsin and mucus (it protects the wall). A ring muscle lets food out little by little.', caption: 'The yellow dots show gastric juice coming from the stomach wall.' },
  { id: 'small', name: 'Small intestine: juices', text: 'Bile from the liver and juice from the pancreas pour in. The wall adds intestinal juice.', caption: 'Green dots: bile from the liver. White dots: pancreatic juice.' },
  { id: 'villi', name: 'Small intestine: villi', text: 'Digestion is finished. Tiny finger-like folds (villi) take the digested food in.', caption: 'The glowing dots show digested food leaving the tube. Villi are too small to see here.' },
  { id: 'large', name: 'Large intestine', text: 'Water and some salts are taken back from what is left.', caption: 'The blue dots show water leaving the large intestine.' },
  { id: 'rectum', name: 'Rectum and anus', text: 'Stool collects in the rectum and leaves through the anus (egestion).', caption: 'Seen from the left side.' },
];

/** The stage of each food after each station, in the order of STATIONS. */
const STAGES: Record<Food, Stage[]> = {
  starch: ['part', 'part', 'part', 'done', 'blood', 'blood', 'blood'],
  protein: ['whole', 'whole', 'part', 'done', 'blood', 'blood', 'blood'],
  fat: ['whole', 'whole', 'whole', 'done', 'blood', 'blood', 'blood'],
};

/** In a few words, what has become of the food. */
const NEWS: Record<Food, string[]> = {
  starch: [
    'Salivary amylase starts to break it into sugar.',
    'Part is sugar now. The food pipe adds no juice.',
    'Gastric juice has no enzyme for starch.',
    'Broken right down to glucose.',
    'Glucose passes through the villi into the blood.',
    'Its glucose is already in the blood.',
    'Its glucose is already in the blood.',
  ],
  protein: [
    'Crushed, but not yet broken down.',
    'Still protein. The food pipe adds no juice.',
    'Pepsin starts to break it down.',
    'Trypsin and intestinal juice give amino acids.',
    'Amino acids pass through the villi into the blood.',
    'Its amino acids are already in the blood.',
    'Its amino acids are already in the blood.',
  ],
  fat: [
    'Crushed and wetted, but still fat.',
    'Still fat. The food pipe adds no juice.',
    'Still fat. It is digested later.',
    'Bile makes droplets. Lipase gives fatty acids and glycerol.',
    'The villi take in the fatty acids and glycerol.',
    'Already taken in by the villi.',
    'Already taken in by the villi.',
  ],
};

export const SHORT: Record<Food, Record<Stage, string>> = {
  starch: { whole: 'not broken down yet', part: 'partly sugar', done: 'glucose', blood: 'taken in' },
  protein: { whole: 'not broken down yet', part: 'partly broken', done: 'amino acids', blood: 'taken in' },
  fat: { whole: 'not broken down yet', part: 'partly broken', done: 'fatty acids + glycerol', blood: 'taken in' },
};

export function foodAt(food: Food, station: number): { stage: Stage; short: string; news: string } {
  const stage = STAGES[food][station]!;
  return { stage, short: SHORT[food][stage], news: NEWS[food][station]! };
}

/* ---------- Challenge 1: put the path in order ---------- */

export const PLACES = [
  { id: 'mouth', name: 'Mouth' },
  { id: 'foodpipe', name: 'Food pipe' },
  { id: 'stomach', name: 'Stomach' },
  { id: 'small', name: 'Small intestine' },
  { id: 'large', name: 'Large intestine' },
  { id: 'anus', name: 'Anus' },
] as const;
export const ORDER: string[] = PLACES.map((p) => p.id);
/** A fixed, mixed order for the buttons. */
export const MIXED = ['stomach', 'large', 'mouth', 'anus', 'small', 'foodpipe'];

export function follow(done: string[], tapped: string): { done: string[]; right: boolean } {
  return ORDER[done.length] === tapped ? { done: [...done, tapped], right: true } : { done, right: false };
}

/* ---------- Challenge 2: where does it happen? ---------- */

export const QUESTIONS: { ask: string; answer: string; why: string }[] = [
  { ask: 'Where does starch start to break down?', answer: 'mouth', why: 'Saliva has salivary amylase.' },
  { ask: 'Where does protein start to break down?', answer: 'stomach', why: 'Pepsin works in the acid of the stomach.' },
  { ask: 'Where does bile meet fat?', answer: 'small', why: 'Bile from the liver breaks fat into droplets there.' },
  { ask: 'Where is digestion finished?', answer: 'small', why: 'Intestinal juice finishes the job in the small intestine.' },
  { ask: 'Where are water and salts taken back from the leftovers?', answer: 'large', why: 'That is the work of the large intestine.' },
];
