import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { PLANT_NOTE } from './content';
import { CASES, grow, HORMONES, type Hormone } from './plants';
import { Plant3D } from './Plant3D';

const PARTS = [
  { id: 'tip', name: 'Shoot tip', text: 'The growing end of the shoot. Auxin is made here.' },
  { id: 'stem', name: 'Stem', text: 'It grows longer with auxin and gibberellin.' },
  { id: 'leaf', name: 'Leaves', text: 'They droop when the plant wilts.' },
  { id: 'cells', name: 'Cells', text: 'A close-up of growing cells, far larger than life. Cytokinin makes them divide.' },
];

export function PlantsScreen({ page, webgl }: ScreenProps) {
  const [hormone, setHormone] = useState<Hormone>('auxin');
  const [time, setTime] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<Hormone | null>(null);
  const shape = grow(hormone, time);
  const done = at >= CASES.length;
  const task = CASES[Math.min(at, CASES.length - 1)]!;
  return (
    <Screen page={page} caption={webgl ? PLANT_NOTE : 'The 3D model needs a newer browser. The words beside it still change.'}
      stage={
        <div className="journey" data-testid="plant" data-hormone={hormone} data-tall={shape.tall.toFixed(2)} data-cells={shape.cells} data-wilt={shape.wilt.toFixed(2)}>
          {webgl ? <Plant3D shape={shape} lamp={hormone === 'auxin'} parts={PARTS} chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/plant.webp" alt="A model plant with drooping leaves" /></div>}
        </div>
      }
      parts={[
        {
          name: 'Try', body: <>
            <div className="choices" role="group" aria-label="Hormone at work">
              {HORMONES.map((h) => <button key={h.id} type="button" aria-pressed={hormone === h.id} onClick={() => { setHormone(h.id); setTime(0); setChosen(null); }}>{h.name}</button>)}
            </div>
            <label className="slider">
              <span>Time passing</span><output>{time}%</output>
              <input type="range" min="0" max="100" aria-label="Time passing" value={time} onChange={(e) => setTime(Number(e.target.value))} />
            </label>
            <div className="meter" aria-live="polite"><p><b>{HORMONES.find((h) => h.id === hormone)!.does}</b></p></div>
          </>,
        },
        {
          name: 'Challenge', body: <section className="mission" aria-label="Challenge" data-testid="cases">
            {done ? <p role="status"><b>All four matched.</b> Auxins and gibberellins aid growth, cytokinins promote cell division, abscisic acid slows growth.</p> : <>
              <h2>Which hormone? {at + 1} of {CASES.length}</h2>
              <p>{task.text}</p>
              <div className="choices">
                {HORMONES.map((h) => <button key={h.id} type="button" data-mark={pick === h.id ? (h.id === task.answer ? 'right' : 'wrong') : ''} onClick={() => setPick(h.id)}>{h.name}</button>)}
              </div>
              {pick && <p role="status">{pick === task.answer ? 'Correct.' : 'Not that one. Try again.'}</p>}
              {pick === task.answer && <button type="button" className="primary" onClick={() => { setAt(at + 1); setPick(null); }}>{at + 1 === CASES.length ? 'Finish' : 'Next'}</button>}
            </>}
          </section>,
        },
        { name: 'Parts', body: <LabelList labels={PARTS} chosen={chosen} onChoose={setChosen} /> },
      ]} />
  );
}
