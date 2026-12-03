import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { IdentifyScreen } from './IdentifyScreen';
import { TissueScreen } from './TissueScreen';

const lesson: Lesson = {
  ...content,
  screens: { tissues: TissueScreen, microscope: MicroscopeScreen, compare: CompareScreen, identify: IdentifyScreen, quiz: QuizScreen },
};
export default lesson;
