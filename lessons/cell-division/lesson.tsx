import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { FissionScreen, MeiosisScreen, MitosisScreen } from './StepScreens';

const lesson: Lesson = {
  ...content,
  screens: { mitosis: MitosisScreen, meiosis: MeiosisScreen, fission: FissionScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
