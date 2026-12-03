import { useState } from 'react';
import { useLesson } from '../../src/engine/context';
import { ModelStage } from '../../src/engine/three/ModelStage';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';

const VIEWS = ['front', 'back', 'inside'];

/** The muscle figure: front, back and inside, each with its own numbered names. */
export function BodyScreen({ page, webgl }: ScreenProps) {
  const models = useLesson().lesson.models!;
  const [at, setAt] = useState('front');
  const [chosen, setChosen] = useState<string | null>(null);
  const model = models[at]!, view = model.views[0]!;
  const labels = model.parts.map((p) => ({ ...p, at: [0, 0] as [number, number] }));
  return (
    <Screen page={page}
      caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <ModelStage model={model} view={view} chosen={chosen} onChoose={setChosen} /> : <div className="photo" />}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {VIEWS.map((id) => <button key={id} type="button" role="radio" aria-checked={at === id} onClick={() => { setAt(id); setChosen(null); }}>{models[id]!.views[0]!.label}</button>)}
        </div>
      )}
      parts={[{ name: 'Parts', body: <LabelList labels={labels} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
