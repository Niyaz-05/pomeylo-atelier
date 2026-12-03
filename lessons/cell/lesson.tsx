import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { CellScreen } from './CellScreen';
import { content } from './content';
import { WaterScreen } from './WaterScreen';

const lesson: Lesson = {
  ...content,
  screens: { cell: CellScreen, water: WaterScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
