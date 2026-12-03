import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { GrowthScreen } from './GrowthScreen';
import { StemScreen } from './StemScreen';
import './plant.css';

const lesson: Lesson = {
  ...content,
  screens: { stem: StemScreen, growth: GrowthScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
