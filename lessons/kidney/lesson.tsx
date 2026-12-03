import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { BodyScreen } from './BodyScreen';
import { content } from './content';
import { UrineScreen } from './UrineScreen';

const lesson: Lesson = {
  ...content,
  screens: { body: BodyScreen, inside: modelPage('kidney'), urine: UrineScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
