import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { ABOUT, MODEL_NOTE, PARTS } from './content';
import { Flower3D } from './Flower3D';

export function FlowerScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <Screen page={page}
      caption={webgl ? MODEL_NOTE : 'The 3D model needs a newer browser. This is a real flower cut lengthwise.'}
      stage={webgl ? <Flower3D chosen={chosen} onChoose={setChosen} label="A model of a flower cut in half, showing its parts." />
        : <div className="photo"><img className="fallback" src="/img/cut-flower.webp" alt="A real flower cut lengthwise" /></div>}
      parts={[
        { name: 'Names', body: <LabelList labels={PARTS} chosen={chosen} onChoose={setChosen} /> },
        { name: 'About', body: <><p>{ABOUT.what}</p><p>{ABOUT.male}</p><p>{ABOUT.both}</p></> },
      ]} />
  );
}
