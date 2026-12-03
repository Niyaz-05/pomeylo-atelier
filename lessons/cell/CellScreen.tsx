import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { Cell3D } from './Cell3D';
import { ANIMAL, MODEL_NOTE, PLANT } from './content';

export function CellScreen({ page, webgl }: ScreenProps) {
  const [kind, setKind] = useState<'animal' | 'plant'>('animal');
  const [chosen, setChosen] = useState<string | null>(null);
  const labels = kind === 'animal' ? ANIMAL : PLANT;
  return (
    <Screen page={page}
      caption={webgl ? MODEL_NOTE : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <Cell3D kind={kind} chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/cheek.webp" alt="Real human cheek cells" /></div>}
      top={
        <div className="row" role="radiogroup" aria-label="Which cell">
          {(['animal', 'plant'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setChosen(null); }}>{k === 'animal' ? 'Animal cell' : 'Plant cell'}</button>)}
        </div>
      }
      parts={[{ name: 'Parts', body: <LabelList labels={labels} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
