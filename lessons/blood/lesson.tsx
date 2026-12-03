import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { ClotScreen } from './ClotScreen';
import { content } from './content';
import { SeparateScreen } from './SeparateScreen';
import { VesselScreen } from './VesselScreen';
import './blood.css';

const lesson: Lesson = {
  ...content,
  screens: { vessel: VesselScreen, separate: SeparateScreen, clot: ClotScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
