import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { MicrobesScreen } from './MicrobesScreen';
import { RiseScreen } from './RiseScreen';
import { WorkScreen } from './WorkScreen';

const lesson: Lesson = {
  ...content,
  screens: { microbes: MicrobesScreen, microscope: MicroscopeScreen, rise: RiseScreen, work: WorkScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
