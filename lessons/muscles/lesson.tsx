import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { BendScreen } from './BendScreen';
import { BodyScreen } from './BodyScreen';
import { content } from './content';

const lesson: Lesson = {
  ...content,
  screens: { muscles: BodyScreen, arm: BendScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
