import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { modelPage } from '../../src/engine/screens/ModelScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { EyeScreen } from './EyeScreen';
import { SeeScreen } from './SeeScreen';

const lesson: Lesson = {
  ...content,
  screens: { eye: EyeScreen, inside: modelPage('cut'), see: SeeScreen, microscope: MicroscopeScreen, cataract: CompareScreen, quiz: QuizScreen },
};
export default lesson;
