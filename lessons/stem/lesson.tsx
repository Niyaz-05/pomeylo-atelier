import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { DyeScreen } from './DyeScreen';
import { JobsScreen } from './JobsScreen';
import { PathsScreen } from './PathsScreen';
import { StemScreen } from './StemScreen';
import './stem.css';

const lesson: Lesson = {
  ...content,
  screens: { stem: StemScreen, paths: PathsScreen, dye: DyeScreen, microscope: MicroscopeScreen, jobs: JobsScreen, quiz: QuizScreen },
};
export default lesson;
