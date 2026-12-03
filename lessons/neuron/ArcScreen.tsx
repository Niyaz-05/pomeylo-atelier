import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { Arm3D } from './Arm3D';
import { ARC, ARC_NOTE, SLICE, SLICE_NOTE } from './content';
import { Cord3D } from './Cord3D';
import { REACH } from './pose';

export function ArcScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<'arm' | 'cord'>('arm');
  const [chosen, setChosen] = useState<string | null>(null);
  const labels = view === 'arm' ? ARC : SLICE;
  return (
    <Screen page={page}
      caption={webgl ? (view === 'arm' ? ARC_NOTE : SLICE_NOTE) : 'The 3D model needs a newer browser. The steps of the path are listed in order.'}
      stage={webgl
        ? view === 'arm' ? <Arm3D key="arm" angle={REACH} chosen={chosen} onChoose={setChosen} /> : <Cord3D key="cord" chosen={chosen} onChoose={setChosen} />
        : <div className="photo"><img className="fallback" src="/img/cells.webp" alt="A real nerve cell in a spinal cord smear" /></div>}
      top={
        <div className="row" role="radiogroup" aria-label="Which view">
          {([['arm', 'Whole path'], ['cord', 'In the cord']] as const).map(([k, name]) => <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => { setView(k); setChosen(null); }}>{name}</button>)}
        </div>
      }
      parts={[{ name: 'Path', body: <LabelList labels={labels} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
