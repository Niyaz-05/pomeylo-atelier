import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { BrainStage } from './BrainStage';
import { PART_NAMES, type View } from './views';

export const NoWebgl = () => <div className="photo"><img className="fallback" src="/img/sagittal.webp" alt="A real human brain cut down the middle" /></div>;
export const asLabels = (view: View) => view.parts.map((p) => ({ id: p.id, name: p.name ?? PART_NAMES[p.id], text: p.text, beyond: p.beyond }));

/** A page of 3D views with named parts: `viewPage(BRAIN_VIEWS)`. */
export function viewPage(views: View[]) {
  return function ViewScreen({ page, webgl }: ScreenProps) {
    const [at, setAt] = useState(0);
    const [chosen, setChosen] = useState<string | null>(null);
    const view = views[at]!;
    return (
      <Screen page={page}
        caption={webgl ? view.note : 'The 3D model needs a newer browser. The names and jobs of the parts are below.'}
        stage={webgl ? <BrainStage view={view} chosen={chosen} onChoose={setChosen} onClose={() => setChosen(null)} /> : <NoWebgl />}
        top={webgl && (
          <div className="row" role="radiogroup" aria-label="How to see it">
            {views.map((v, i) => <button key={v.id} type="button" role="radio" aria-checked={at === i} onClick={() => { setAt(i); setChosen(null); }}>{v.label}</button>)}
          </div>
        )}
        parts={[{ name: 'Parts', body: <LabelList labels={asLabels(view)} chosen={chosen} onChoose={setChosen} /> }]} />
    );
  };
}
