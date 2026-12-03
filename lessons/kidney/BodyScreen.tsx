import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, usePhone } from '../../src/engine/ui/parts';
import { ABOUT, BODY, VIEWS, type BodyView } from './content';
import { KidneyBody } from './KidneyBody';

export function BodyScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<BodyView>('close');
  const [chosen, setChosen] = useState<string | null>(null);
  const phone = usePhone();
  const about = <><p>{ABOUT.excretion}</p><p>{ABOUT.system}</p><p>{ABOUT.plants}</p></>;
  return (
    <Screen page={page}
      caption={webgl ? VIEWS.find((v) => v.id === view)!.note : 'The 3D body needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <KidneyBody view={view} chosen={chosen} onChoose={setChosen} />
        : <div className="photo"><img className="fallback" src="/img/whole.webp" alt="A real sheep kidney" /></div>}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {VIEWS.map((v) => <button key={v.id} type="button" role="radio" aria-checked={view === v.id} onClick={() => { setView(v.id); setChosen(null); }}>{v.label}</button>)}
        </div>
      )}
      parts={[
        { name: 'Parts', body: <LabelList labels={BODY} chosen={chosen} onChoose={setChosen} /> },
        // A phone gives this its own tab; a wider screen folds it away, so the names stay in view.
        { name: 'About', body: phone ? about : <details><summary>What is excretion?</summary>{about}</details> },
      ]} />
  );
}
