import { useState } from 'react';
import { useLesson } from '../../src/engine/context';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { EarStage } from './EarStage';

/** Two framings of the one ear: each is its own model entry, so that the small deep parts fill the picture. */
export function PartsScreen({ page, webgl }: ScreenProps) {
  const models = useLesson().lesson.models!;
  const keys = Object.keys(models);
  const [key, setKey] = useState(keys[0]!);
  const [chosen, setChosen] = useState<string | null>(null);
  const model = models[key]!, view = model.views[0]!;
  return (
    <Screen page={page}
      caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
      stage={webgl ? <EarStage key={key} frame={key === 'ear' ? 'head' : 'close'} parts={model.parts.map((x) => x.id)} numbered={view.list ?? model.parts.map((x) => x.id)} chosen={chosen} onChoose={setChosen} onClose={() => setChosen(null)} /> : <div className="photo" />}
      top={webgl && (
        <div className="row" role="radiogroup" aria-label="How to see it">
          {keys.map((k) => <button key={k} type="button" role="radio" aria-checked={key === k} onClick={() => { setKey(k); setChosen(null); }}>{models[k]!.views[0]!.label}</button>)}
        </div>
      )}
      parts={[{ name: 'Parts', body: <LabelList labels={model.parts} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
