import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { JourneyScreen } from './JourneyScreen';
import { FemaleScreen, MaleScreen } from './OrgansScreen';
import './reproductive.css';

const lesson: Lesson = {
  ...content,
  screens: { female: FemaleScreen, male: MaleScreen, journey: JourneyScreen, microscope: MicroscopeScreen, quiz: QuizScreen },
};
export default lesson;
