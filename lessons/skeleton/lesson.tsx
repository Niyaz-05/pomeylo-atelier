import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { JointsScreen } from './JointsScreen';

const lesson: Lesson = {
  ...content,
  screens: { parts: modelPage('body'), joints: JointsScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
