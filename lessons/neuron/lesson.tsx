import type { Lesson } from '../../src/engine/types';
import { CompareScreen } from '../../src/engine/screens/CompareScreen';
import { MicroscopeScreen } from '../../src/engine/screens/MicroscopeScreen';
import { QuizScreen } from '../../src/engine/screens/QuizScreen';
import { ArcScreen } from './ArcScreen';
import { content } from './content';
import { NeuronScreen } from './NeuronScreen';
import { ReflexScreen } from './ReflexScreen';

const lesson: Lesson = {
  ...content,
  screens: { neuron: NeuronScreen, arc: ArcScreen, reflex: ReflexScreen, microscope: MicroscopeScreen, compare: CompareScreen, quiz: QuizScreen },
};
export default lesson;
