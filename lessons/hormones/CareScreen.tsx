import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { CARE, SIZES, image } from './content';

export function CareScreen({ page }: ScreenProps) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const view = CARE[at]!;
  return (
    <Screen page={page} caption={view.note}
      stage={<PhotoView key={view.id} image={image(view.id)} size={SIZES[view.id]} alt={view.note} labels={view.labels} chosen={chosen} onChoose={setChosen} />}
      top={
        <div className="row" role="radiogroup" aria-label="Which story">
          {CARE.map((c, i) => <button key={c.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{c.title}</button>)}
        </div>
      }
      parts={[
        { name: 'About', body: <p>{view.about}</p> },
        { name: 'Parts', body: <LabelList labels={view.labels} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
