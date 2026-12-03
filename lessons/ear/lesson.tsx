import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { PartsScreen } from './PartsScreen';
import { PathScreen } from './PathScreen';

const lesson: Lesson = {
  ...content,
  screens: { parts: PartsScreen, path: PathScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
