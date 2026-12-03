import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { ABOUT, VIEWS } from './content';
import { SkinStage } from './SkinBlock';

export function BlockScreen({ page, webgl }: ScreenProps) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const view = VIEWS[at]!;
  return (
    <Screen page={page}
      caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <SkinStage parts={view.parts} seeThrough={view.id === 'inside'} chosen={chosen} onChoose={setChosen} />
        : <div className="photo"><img className="fallback" src="/img/layers.webp" alt="Real skin sliced thin and stained" /></div>}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {VIEWS.map((v, i) => <button key={v.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.label}</button>)}
        </div>
      )}
      parts={[
        { name: 'Parts', body: <LabelList labels={view.parts} chosen={chosen} onChoose={setChosen} /> },
        { name: 'About', body: <p>{ABOUT}</p> },
      ]} />
  );
}
