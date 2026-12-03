import { useState } from 'react';
import { useLesson } from '../context';
import { ModelStage } from '../three/ModelStage';
import type { ScreenProps } from '../types';
import { LabelList, Screen } from '../ui/parts';

/** A page showing one of the lesson's 3D models: `modelPage('outside')`. */
export function modelPage(key: string) {
  return function ModelScreen({ page, webgl }: ScreenProps) {
    const model = useLesson().lesson.models![key]!;
    const [at, setAt] = useState(0);
    const [chosen, setChosen] = useState<string | null>(null);
    const view = model.views[at]!;
    const labels = model.parts.filter((p) => (view.list ? view.list.includes(p.id) : !view.hide?.includes(p.id))).map((p) => ({ ...p, at: [0, 0] as [number, number] }));
    return (
      <Screen page={page}
        caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
        stage={webgl ? <ModelStage model={model} view={view} chosen={chosen} onChoose={setChosen} /> : <div className="photo" />}
        top={webgl && model.views.length > 1 && (
          <div className="row" role="radiogroup" aria-label="How to see it">
            {model.views.map((v, i) => <button key={v.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.label}</button>)}
          </div>
        )}
        parts={[{ name: 'Parts', body: <LabelList labels={labels} numbers={labels.map((l) => model.parts.findIndex((p) => p.id === l.id) + 1)} chosen={chosen} onChoose={setChosen} /> }]} />
    );
  };
}
