import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { SeedScreen } from './SeedScreen';
import { SproutScreen } from './SproutScreen';
import { TravelScreen } from './TravelScreen';
import './seed.css';

const lesson: Lesson = {
  ...content,
  screens: { seed: SeedScreen, photos: MicroscopeScreen, sprout: SproutScreen, travel: TravelScreen, quiz: QuizScreen },
};
export default lesson;
