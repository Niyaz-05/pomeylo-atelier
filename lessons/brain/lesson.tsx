import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { JobsScreen } from './JobsScreen';
import { viewPage } from './ViewScreen';
import { BRAIN_VIEWS, NERVE_VIEWS } from './views';

const lesson: Lesson = {
  ...content,
  screens: { brain: viewPage(BRAIN_VIEWS), nerves: viewPage(NERVE_VIEWS), jobs: JobsScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
