import { useState } from 'react';
import { useLesson } from '../../src/engine/context';
import { ModelStage } from '../../src/engine/three/ModelStage';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';

/** Like the engine's model page, but the socket is a model of its own, so that the eye alone fills the picture. */
export function EyeScreen({ page, webgl }: ScreenProps) {
  const { outside, socket } = useLesson().lesson.models!;
  const views = [outside!, socket!].flatMap((model) => model.views.map((view) => ({ model, view })));
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const { model, view } = views[at]!;
  const labels = model.parts.filter((p) => (view.list ? view.list.includes(p.id) : !view.hide?.includes(p.id)));
  return (
    <Screen page={page}
      caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <ModelStage key={String(model === socket)} model={model} view={view} chosen={chosen} onChoose={setChosen} /> : <div className="photo" />}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {views.map((v, i) => <button key={v.view.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.view.label}</button>)}
        </div>
      )}
      parts={[{ name: 'Parts', body: <LabelList labels={labels} numbers={labels.map((l) => model.parts.findIndex((p) => p.id === l.id) + 1)} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
