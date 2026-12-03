import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { PhotoView } from '../../src/engine/ui/PhotoView';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { BECOMES, image, VIEWS } from './content';

export function TravelScreen({ page }: ScreenProps) {
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const view = VIEWS[at]!;
  const photo = image(view.id);
  return (
    <Screen page={page} caption={view.note}
      stage={<PhotoView key={view.id} image={photo.image} size={photo.size} alt={view.alt} labels={view.labels} chosen={chosen} onChoose={setChosen} />}
      top={
        <div className="row" role="radiogroup" aria-label="Picture">
          {VIEWS.map((v, i) => <button key={v.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.tab}</button>)}
        </div>
      }
      parts={[
        { name: 'Parts', body: <><h2>{view.title}</h2><LabelList labels={view.labels} chosen={chosen} onChoose={setChosen} /></> },
        {
          name: 'About', body: (
            <>
              {view.about.map((a) => <p key={a}>{a}</p>)}
              <section className="becomes" aria-label="After fertilisation">
                <h3>After fertilisation</h3>
                <ul>{BECOMES.map(([from, to]) => <li key={from}><b>{from}</b> becomes the {to}</li>)}</ul>
              </section>
            </>
          ),
        },
      ]} />
  );
}
