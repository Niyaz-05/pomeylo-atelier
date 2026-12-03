import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { FlowerScreen } from './FlowerScreen';
import { SeedScreen } from './SeedScreen';
import './flower.css';

const lesson: Lesson = {
  ...content,
  screens: { flower: FlowerScreen, microscope: MicroscopeScreen, seed: SeedScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
