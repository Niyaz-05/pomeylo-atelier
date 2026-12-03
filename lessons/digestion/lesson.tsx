import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { JourneyScreen } from './JourneyScreen';

const lesson: Lesson = {
  ...content,
  screens: { organs: modelPage('organs'), journey: JourneyScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
