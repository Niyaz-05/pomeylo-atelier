import { useState } from 'react';
import { ModelStage } from '../../src/engine/three/ModelStage';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, usePhone } from '../../src/engine/ui/parts';
import { ABOUT, HEALTH, MODELS } from './content';

function Organs({ page, webgl, who }: ScreenProps & { who: 'female' | 'male' }) {
  const model = MODELS[who];
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const phone = usePhone();
  const view = model.views[at]!;
  const labels = model.parts.filter((p) => (view.list ? view.list.includes(p.id) : !view.hide?.includes(p.id))).map((p) => ({ id: p.id, name: p.name, text: p.text }));
  const grow = <><p>{ABOUT.puberty}</p><p>{who === 'female' ? ABOUT.cycle : ABOUT.testes}</p></>;
  const health = <>{HEALTH.map((h) => <p key={h}>{h}</p>)}</>;
  return (
    <Screen page={page}
      caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <ModelStage model={model} view={view} chosen={chosen} onChoose={setChosen} /> : <div className="photo" />}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {model.views.map((v, i) => <button key={v.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.label}</button>)}
        </div>
      )}
      parts={[
        { name: 'Parts', body: <LabelList labels={labels} numbers={labels.map((l) => model.parts.findIndex((p) => p.id === l.id) + 1)} chosen={chosen} onChoose={setChosen} /> },
        // A phone gives these their own tabs; a wider screen folds them away, so the names stay in view.
        { name: 'Growing up', body: phone ? grow : <details><summary>Growing up</summary>{grow}</details> },
        { name: 'Health', body: phone ? health : <details><summary>Staying healthy</summary>{health}</details> },
      ]} />
  );
}

export const FemaleScreen = (props: ScreenProps) => <Organs {...props} who="female" />;
export const MaleScreen = (props: ScreenProps) => <Organs {...props} who="male" />;
