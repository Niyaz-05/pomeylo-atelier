import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen, useSize } from '../../src/engine/ui/parts';
import { ABOUT, MODEL_NOTE, OPENED, WHOLE } from './content';
import { HALF, Seed3D } from './Seed3D';

export function SeedScreen({ page, webgl }: ScreenProps) {
  const [open, setOpen] = useState(true);
  const [chosen, setChosen] = useState<string | null>(null);
  const [box, area] = useSize<HTMLDivElement>();
  // The ball the camera must fit: set by the height on a wide picture, by the width on a narrow one.
  const aspect = area.h ? area.w / area.h : 1.6;
  const [wide, high] = HALF[open ? 'opened' : 'whole'];
  const radius = aspect >= 1 ? Math.max(high, wide / aspect) : wide;
  const parts = open ? OPENED : WHOLE;
  return (
    <Screen page={page}
      caption={webgl ? MODEL_NOTE : 'The 3D model needs a newer browser. Here is a real photo of an opened peanut seed.'}
      stage={
        <div ref={box} data-testid="seed" data-open={open} style={{ position: 'absolute', inset: 0 }}>
          {webgl ? <Seed3D open={open} chosen={chosen} onChoose={setChosen} radius={radius} />
            : <div className="photo"><img className="fallback" src="/img/peanut.webp" alt="A real opened peanut seed with its young plant" /></div>}
        </div>
      }
      top={
        <div className="row" role="radiogroup" aria-label="Seed">
          {[true, false].map((o) => <button key={String(o)} type="button" role="radio" aria-checked={open === o} onClick={() => { setOpen(o); setChosen(null); }}>{o ? 'Opened' : 'Whole seed'}</button>)}
        </div>
      }
      parts={[
        { name: 'Parts', body: <LabelList labels={parts} chosen={chosen} onChoose={setChosen} /> },
        { name: 'About', body: <>{ABOUT.map((a) => <p key={a}>{a}</p>)}</> },
      ]} />
  );
}
