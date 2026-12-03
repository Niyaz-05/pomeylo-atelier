import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { CareScreen } from './CareScreen';
import { content } from './content';
import { GlandsScreen } from './GlandsScreen';
import { PlantsScreen } from './PlantsScreen';
import { SugarScreen } from './SugarScreen';
import './hormones.css';

const lesson: Lesson = {
  ...content,
  screens: { glands: GlandsScreen, sugar: SugarScreen, microscope: MicroscopeScreen, care: CareScreen, plants: PlantsScreen, quiz: QuizScreen },
};
export default lesson;
