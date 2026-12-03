import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { PumpScreen } from './PumpScreen';

const lesson: Lesson = {
  ...content,
  screens: { heart: modelPage('outside'), inside: modelPage('inside'), pumping: PumpScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
