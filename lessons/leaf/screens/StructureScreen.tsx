import { useState } from 'react';
import { Layers3D } from '../three/Layers3D';
import { LabelList, Screen } from '../../../src/engine/ui/parts';
import type { ScreenProps } from '../../../src/engine/types';
import { LAYERS, MODEL_NOTE } from '../content';

export function StructureScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [apart, setApart] = useState(true);
  const labels = LAYERS.map((l) => ({ ...l, at: [0, 0] as [number, number] }));
  return (
    <Screen page={page}
      caption={webgl ? MODEL_NOTE : 'The 3D model needs a newer browser. The names and jobs of the layers are below.'}
      stage={webgl
        ? <Layers3D apart={apart} chosen={chosen} onChoose={setChosen} />
        : <div className="photo"><img className="fallback" src="/img/slice-dicot.webp" alt="A real slice across a privet leaf" /></div>}
      top={webgl && (
        <div className="row">
          <button type="button" aria-pressed={apart} onClick={() => setApart(!apart)}>⇕ Layers apart: {apart ? 'On' : 'Off'}</button>
        </div>
      )}
      parts={[{ name: 'Layers', body: <LabelList labels={labels} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
