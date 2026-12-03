import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { BlockScreen } from './BlockScreen';
import { content } from './content';
import { HeatScreen } from './HeatScreen';
import './skin.css';

const lesson: Lesson = {
  ...content,
  screens: { block: BlockScreen, heat: HeatScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
