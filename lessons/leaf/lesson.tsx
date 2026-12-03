import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { FoodScreen } from './screens/FoodScreen';
import { LeafScreen } from './screens/LeafScreen';
import { StructureScreen } from './screens/StructureScreen';

const lesson: Lesson = {
  ...content,
  screens: { leaf: LeafScreen, structure: StructureScreen, food: FoodScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
