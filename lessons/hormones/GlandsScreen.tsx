import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { Body3D } from './Body3D';
import { ABOUT, BODY_NOTE, FEEDBACK, FRIGHT_NOTE, FRIGHT_PARTS, GLANDS } from './content';

export function GlandsScreen({ page, webgl }: ScreenProps) {
  const [view, setView] = useState<'glands' | 'fright'>('glands');
  const [chosen, setChosen] = useState<string | null>(null);
  const [fright, setFright] = useState(false);
  const glands = view === 'glands';
  return (
    <Screen page={page}
      caption={webgl ? (glands ? BODY_NOTE : FRIGHT_NOTE) : 'The 3D model needs a newer browser. The names and jobs are listed here.'}
      stage={webgl
        ? <div className="journey" data-testid="body" data-view={view} data-fright={fright}>
            <Body3D view={view} fright={fright} chosen={chosen} onChoose={setChosen} />
          </div>
        : <div className="photo"><img className="fallback" src="/img/islet.webp" alt="A real slice of pancreas" /></div>}
      top={
        <div className="row" role="radiogroup" aria-label="What to see">
          <button type="button" role="radio" aria-checked={glands} onClick={() => { setView('glands'); setChosen(null); setFright(false); }}>Glands</button>
          <button type="button" role="radio" aria-checked={!glands} onClick={() => { setView('fright'); setChosen(null); }}>Fright</button>
        </div>
      }
      parts={glands
        ? [
          { name: 'Parts', body: <LabelList labels={GLANDS} chosen={chosen} onChoose={setChosen} /> },
          { name: 'About', body: <><p>{ABOUT}</p><p>{FEEDBACK}</p></> },
        ]
        : [
          {
            name: 'Try', body: <>
              <div className="row" role="group" aria-label="Mood">
                <button type="button" aria-pressed={!fright} onClick={() => setFright(false)}>Calm</button>
                <button type="button" aria-pressed={fright} onClick={() => setFright(true)}>Frightened</button>
              </div>
              <div className="meter" aria-live="polite">
                <p><b>{fright ? 'Adrenaline pours into the blood. The body gets ready to fight or run.' : 'All calm. Choose “Frightened” and watch the heart.'}</b></p>
              </div>
            </>,
          },
          { name: 'Parts', body: <LabelList labels={FRIGHT_PARTS} chosen={chosen} onChoose={setChosen} /> },
        ]} />
  );
}
