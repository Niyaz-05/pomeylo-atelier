import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { BreathScreen } from './BreathScreen';
import { content } from './content';
import { SacScreen } from './SacScreen';

const lesson: Lesson = {
  ...content,
  screens: { lungs: modelPage('lungs'), breathing: BreathScreen, sacs: SacScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
