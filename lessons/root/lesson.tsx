import type { Lesson } from '../../src/engine/types';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { content } from './content';
import { InsideScreen } from './InsideScreen';
import { PhotosScreen } from './PhotosScreen';
import { WaterScreen } from './WaterScreen';
import './root.css';

const lesson: Lesson = {
  ...content,
  screens: { inside: InsideScreen, water: WaterScreen, microscope: MicroscopeScreen, photos: PhotosScreen, quiz: QuizScreen },
};
export default lesson;
